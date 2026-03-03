import React, { forwardRef, useRef, useEffect } from 'react';
import { useSpring, a, easings } from '@react-spring/three';
import { useDrag } from '@use-gesture/react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import AntigravityCanvas from './AntigravityCanvas';

const Page = forwardRef(({ index, content, isFlipped, thickness = 0.003, url, isCover, color, onFlip, isNew, editingIndex, onEditPage }, ref) => {
    const { size, viewport } = useThree();

    // Offset the page slightly on the Z axis to create thickness and prevent z-fighting
    // Negative Z stacking ensures pages don't clip through when flipped
    const zOffset = index * -thickness;

    // We store velocity for Antigravity Jostle
    const [flipVelocity, setFlipVelocity] = React.useState(0);

    // The Spring physics for the flip.
    // iOS-style spring: High mass, high damping for a "heavy paper" feel
    const [{ rotationY }, api] = useSpring(() => ({
        rotationY: isFlipped ? -Math.PI : 0,
        config: { duration: 850, easing: easings.easeInOutSine }, // ARCHIVE sweep duration
        onChange: (res) => {
            // Very roughly calculate speed of flip for the jostle effect
            setFlipVelocity(res.value.rotationY || 0);
        },
        onRest: (res) => {
            // The "Thud" Sound: Add a tiny haptic or audio trigger when the rotation reaches its limit
            const rot = res.value.rotationY;
            if (rot === 0 || Math.abs(rot + Math.PI) < 0.01) {
                try {
                    const ctx = new (window.AudioContext || window.webkitAudioContext)();
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(80, ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 0.08);
                    gain.gain.setValueAtTime(0.2, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.08);
                } catch (err) { }
            }
        }
    }));

    // Spawn Animation for new pages
    const { scale, positionY } = useSpring({
        from: {
            scale: isNew ? 0.9 : 1,
            positionY: isNew ? -2 : 0
        },
        to: {
            scale: 1,
            positionY: 0
        },
        config: { mass: 1, tension: 120, friction: 20 }
    });

    // Update spring when external state changes
    useEffect(() => {
        api.start({ rotationY: isFlipped ? -Math.PI : 0 });
    }, [isFlipped, api]);

    const bind = useDrag(({ movement: [mx, my], velocity: [vx, vy], direction: [dx, dy], down, cancel }) => {
        // Disable page flipping while a page is being edited
        if (editingIndex !== null) return;

        // Map pixel drag to rotation angle. Book width is nominally 2 units.
        const rotationMap = (mx / size.width) * Math.PI * 1.5;

        let targetRot;
        if (isFlipped) {
            targetRot = -Math.PI + rotationMap;
        } else {
            targetRot = rotationMap;
        }

        // Clamp between 0 and -PI
        targetRot = Math.max(-Math.PI, Math.min(0, targetRot));

        if (down) {
            api.start({ rotationY: targetRot, immediate: true });
        } else {
            // Released! Check if dragged > 90 degrees or velocity > 0.5
            const threshold = Math.PI * 0.5; // 90 degrees
            let shouldFlip = false;

            if (!isFlipped && (targetRot < -threshold || (vx > 0.5 && dx < 0))) {
                shouldFlip = true;
            } else if (isFlipped && (targetRot > -Math.PI + threshold || (vx > 0.5 && dx > 0))) {
                shouldFlip = true;
            }

            if (shouldFlip) {
                if (onFlip) onFlip(index);
            } else {
                // Snap back to current state
                api.start({ rotationY: isFlipped ? -Math.PI : 0, immediate: false });
            }
        }
    });

    const frontColor = isCover ? color : '#FEFDF9';
    const backColor = isCover ? color : '#F8F6F0';

    return (
        // The group is positioned at the spine (X offset). X mapping assumes book width ~2 units.
        <a.group
            ref={ref}
            position={positionY.to(y => [0, y, zOffset])}
            rotation-y={rotationY}
            scale={scale}
        >
            <mesh
                position={[1, 0, 0]} // Shift mesh so the left edge of the mesh is at the group's origin (spine)
                onClick={(e) => {
                    e.stopPropagation();
                    if (editingIndex === index) return; // Already editing
                    if (onEditPage) onEditPage(index);
                }}
                {...bind()}
            >
                {/* A simple plane to act as the paper. We use BoxGeometry for physical thickness if needed, or Plane with DoubleSide */}
                {/* The Page Edge: 0.01 depth to catch the light. Ratio 4:5 (2, 2.5) */}
                <boxGeometry args={[2, 2.5, 0.01]} />

                {/* Material array for BoxGeometry: [right, left, top, bottom, front, back] */}
                <meshPhysicalMaterial attach="material-0" color={backColor} roughness={0.8} />
                <meshPhysicalMaterial attach="material-1" color={backColor} roughness={0.8} />
                <meshPhysicalMaterial attach="material-2" color={backColor} roughness={0.8} />
                <meshPhysicalMaterial attach="material-3" color={backColor} roughness={0.8} />
                <meshPhysicalMaterial attach="material-4" color={frontColor} roughness={0.8} envMapIntensity={0.5} />
                <meshPhysicalMaterial attach="material-5" color={backColor} roughness={0.8} envMapIntensity={0.5} />

                {/* Embed the HTML content inside the 3D space */}
                {!isCover && (
                    <AntigravityCanvas
                        content={content}
                        flipVelocity={flipVelocity}
                        isActive={editingIndex === index && !isFlipped}
                    />
                )}
                {/* And the back cover side (flipped horizontally) */}
                {!isCover && (
                    <group rotation={[0, Math.PI, 0]} position={[0, 0, -0.005]}>
                        <AntigravityCanvas
                            content={'(Back side placeholder)'}
                            flipVelocity={flipVelocity}
                            isActive={editingIndex === index && isFlipped}
                        />
                    </group>
                )}
            </mesh>
        </a.group>
    );
});

export default Page;

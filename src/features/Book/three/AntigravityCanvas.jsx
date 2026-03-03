import React, { useRef, useState } from 'react';
import { useSpring, a } from '@react-spring/web';
import { useDrag } from '@use-gesture/react';
import { Html } from '@react-three/drei';

// This sits INSIDE the 3D Page mesh, projecting a 2D HTML plane
const AntigravityCanvas = ({ content, flipVelocity = 0, isActive = false }) => {
    // Basic react-spring physics for the inner content
    const [{ x, y }, api] = useSpring(() => ({
        x: 0,
        y: 0,
        config: { mass: 1, tension: 120, friction: 14 }
    }));

    // "Jostle" effect: Map the flip velocity to a lateral force
    React.useEffect(() => {
        if (isActive && Math.abs(flipVelocity) > 0.1) {
            // Apply a sudden impulse based on the flip speed
            api.start({
                from: { x: x.get(), y: y.get() },
                to: async (next) => {
                    // Push outwards
                    await next({ x: flipVelocity * 50, config: { tension: 300, friction: 10 } });
                    // Settle back to 0 (gravity)
                    await next({ x: 0, config: { tension: 120, friction: 14 } });
                }
            });
        }
    }, [flipVelocity, isActive, api]);

    // Antigravity dragging interaction
    const bind = useDrag(({ down, movement: [mx, my], velocity: [vx, vy], direction: [dx, dy] }) => {
        api.start({
            x: down ? mx : 0,
            y: down ? my : 0,
            // If released, let it rubber-band back with some residual velocity
            config: { mass: 1, tension: down ? 1000 : 120, friction: down ? 40 : 14 }
        });
    }, {
        bounds: { left: -100, right: 100, top: -100, bottom: 100 },
        rubberband: true
    });

    return (
        // The Html component bridges R3F meshes to standard DOM nodes
        <Html transform position={[1, 0, 0.005]} distanceFactor={3} zIndexRange={[100, 0]} >
            <div className="antigravity-container" style={{ width: '400px', height: '600px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <a.div
                    {...bind()}
                    style={{
                        x, y,
                        cursor: 'grab',
                        padding: '20px',
                        background: 'rgba(255,255,255,0.8)',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        touchAction: 'none' // required for useGesture
                    }}
                >
                    {/* The actual content could be complex React nodes here */}
                    {content || '(Empty Page)'}
                </a.div>
            </div>
        </Html>
    );
};

export default AntigravityCanvas;

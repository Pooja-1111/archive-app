import React, { Suspense, useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, OrbitControls } from '@react-three/drei';
import { useSpring, a } from '@react-spring/three';
import Book from './Book';

const CameraRig = ({ editingIndex, currentSpread }) => {
    // Determine the target position based on if we are editing and which side the page is on
    // The exact position depends on the book geometry: 
    // Left page (flipped): X = -1
    // Right page (unflipped): X = +1
    // The Book group itself is at X = -1, and flipped pages pivot left. So a flipped page center is at X=-2. Unflipped center is X=0.

    let targetPosition = [0, 1.5, 6]; // Default
    let targetRotation = [0, 0, 0];

    if (editingIndex !== null) {
        const isFlipped = currentSpread > editingIndex;
        // Shift camera left for flipped pages, right for unflipped ones.
        targetPosition = [isFlipped ? -2 : 0, 0, 2];
        // Look slightly down or straight on. We want orthographic-like flat view.
        targetRotation = [0, 0, 0];
    }

    const { position } = useSpring({
        position: targetPosition,
        config: { mass: 1, tension: 170, friction: 26 }
    });

    useFrame((state) => {
        // We manually update camera in useFrame instead of <a.perspectiveCamera> since Canvas manages default camera
        const targetPos = position.get();
        state.camera.position.set(targetPos[0], targetPos[1], targetPos[2]);

        // If editing, we want to look straight ahead. If normal, we look slightly down at the center of the book (-1, 0, 0)
        if (editingIndex !== null) {
            state.camera.lookAt(targetPos[0], targetPos[1], 0);
        } else {
            state.camera.lookAt(-1, 0, 0);
        }
        state.camera.updateProjectionMatrix();
    });

    return null;
};

const BookScene = ({ notebook, currentPage, onPageTurn, editingIndex, onEditPage }) => {
    // Basic setup for the environment layout
    return (
        <div style={{ width: '100%', height: '100%' }}>
            <Canvas shadows camera={{ position: [0, 1.5, 6], fov: 30 }}>
                <Suspense fallback={null}>
                    {/* Lighting */}
                    <ambientLight intensity={0.5} />
                    <directionalLight
                        position={[2, 5, 2]}
                        intensity={1}
                        castShadow
                        shadow-mapSize-width={2048}
                        shadow-mapSize-height={2048}
                        shadow-bias={-0.0001}
                    />

                    {/* Environment map for Apple-like reflection */}
                    <Environment preset="city" />

                    <CameraRig editingIndex={editingIndex} currentSpread={currentPage} />

                    {/* Main Book Object */}
                    <Book
                        notebook={notebook}
                        currentSpread={currentPage}
                        onFlipPage={onPageTurn}
                        editingIndex={editingIndex}
                        onEditPage={onEditPage}
                    />

                    {/* Ambient Contact Shadow */}
                    <ContactShadows
                        position={[0, -1.5, 0]}
                        opacity={0.4}
                        scale={20}
                        blur={2}
                        far={4.5}
                    />

                    {/* Controls (Optional, usually we lock it to a static view, but Orbit helps debugging) */}
                    {/* Disable orbit controls when editing so we don't break the orthographic illusion */}
                    <OrbitControls
                        enablePan={false}
                        enableZoom={false}
                        minPolarAngle={Math.PI / 4}
                        maxPolarAngle={Math.PI / 2}
                        minAzimuthAngle={-Math.PI / 4}
                        maxAzimuthAngle={Math.PI / 4}
                        enabled={editingIndex === null}
                    />
                </Suspense>
            </Canvas>
        </div>
    );
};

export default BookScene;

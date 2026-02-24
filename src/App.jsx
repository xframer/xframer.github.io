import React, { useState, useRef, useEffect } from "react";

const App = () => {
    const canvasRef = useRef(null);
    const [userImg, setUserImg] = useState(null);
    const [textureImg, setTextureImg] = useState(null);

    // CONFIGURATION
    const [thickness, setThickness] = useState(50); // Wood Frame Width
    const [matWidth, setMatWidth] = useState(70); // White Space Width (Marie Louise)

    // KEEP YOUR URL HERE
    const TEXTURE_URL = "wood-texture.jpg";

    // --- 1. LOAD TEXTURE ---
    useEffect(() => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = TEXTURE_URL;
        img.onload = () => {
            setTextureImg(img);
        };
    }, []);

    // --- 2. RENDER LOGIC ---
    useEffect(() => {
        if (!canvasRef.current || !userImg || !textureImg) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        // --- CALCULATE DIMENSIONS ---
        // Total Size = Image + Mat (White) + Frame (Wood)
        const totalContentW = userImg.width + matWidth * 2;
        const totalContentH = userImg.height + matWidth * 2;

        const totalW = totalContentW + thickness * 2;
        const totalH = totalContentH + thickness * 2;

        // Update Canvas Size
        canvas.width = totalW;
        canvas.height = totalH;

        // --- A. DRAW THE WOOD FRAME (Outer Layer) ---
        // This logic rotates/stretches the plank texture
        const drawSide = (side) => {
            ctx.save();
            ctx.beginPath();

            // Trapezoid Paths (Mitre Joints)
            if (side === 0) {
                // Top
                ctx.moveTo(0, 0);
                ctx.lineTo(totalW, 0);
                ctx.lineTo(totalW - thickness, thickness);
                ctx.lineTo(thickness, thickness);
            } else if (side === 1) {
                // Right
                ctx.moveTo(totalW, 0);
                ctx.lineTo(totalW, totalH);
                ctx.lineTo(totalW - thickness, totalH - thickness);
                ctx.lineTo(totalW - thickness, thickness);
            } else if (side === 2) {
                // Bottom
                ctx.moveTo(totalW, totalH);
                ctx.lineTo(0, totalH);
                ctx.lineTo(thickness, totalH - thickness);
                ctx.lineTo(totalW - thickness, totalH - thickness);
            } else if (side === 3) {
                // Left
                ctx.moveTo(0, totalH);
                ctx.lineTo(0, 0);
                ctx.lineTo(thickness, thickness);
                ctx.lineTo(thickness, totalH - thickness);
            }
            ctx.closePath();
            ctx.clip();

            // Texture Rotation/Stretching Logic
            const isSideVertical = side === 1 || side === 3;
            const isTextureVertical = textureImg.height > textureImg.width;

            let dx, dy, dw, dh;
            if (!isSideVertical) {
                // Top/Bottom
                dx = 0;
                dy = side === 0 ? 0 : totalH - thickness;
                dw = totalW;
                dh = thickness;
            } else {
                // Left/Right
                dx = side === 3 ? 0 : totalW - thickness;
                dy = 0;
                dw = thickness;
                dh = totalH;
            }

            if (isSideVertical !== isTextureVertical) {
                // Rotate Texture 90deg
                const cx = dx + dw / 2;
                const cy = dy + dh / 2;
                ctx.translate(cx, cy);
                ctx.rotate((-90 * Math.PI) / 180);
                ctx.drawImage(textureImg, -dh / 2, -dw / 2, dh, dw);
            } else {
                // Normal Draw
                ctx.drawImage(textureImg, dx, dy, dw, dh);
            }

            // Lighting (Bevel)
            if (side === 0 || side === 3) {
                ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
            } else {
                ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
            }
            ctx.fill();
            ctx.restore();
        };

        // Draw the 4 Wood Sides
        drawSide(0);
        drawSide(1);
        drawSide(2);
        drawSide(3);

        // --- B. DRAW THE MARIE LOUISE (White Mat) ---
        // This fills the hole inside the wood frame
        const matX = thickness;
        const matY = thickness;

        ctx.fillStyle = "#fcfbf9"; // Off-white / Cream linen color
        ctx.fillRect(matX, matY, totalContentW, totalContentH);

        // --- C. SHADOW 1: WOOD CASTING ON MAT ---
        // Inner shadow on the wood frame
        ctx.save();
        ctx.beginPath();
        ctx.rect(matX, matY, totalContentW, totalContentH);
        ctx.clip();
        ctx.shadowColor = "rgba(0,0,0,0.7)";
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;
        ctx.lineWidth = 10;
        ctx.strokeStyle = "rgba(0,0,0,0.1)"; // Invisible stroke to cast shadow
        ctx.strokeRect(
            matX - 5,
            matY - 5,
            totalContentW + 10,
            totalContentH + 10,
        );
        ctx.restore();

        // --- D. DRAW THE USER IMAGE ---
        const imgX = thickness + matWidth;
        const imgY = thickness + matWidth;

        ctx.drawImage(userImg, imgX, imgY);

        // --- E. SHADOW 2: MAT CASTING ON PHOTO ---
        // Deep shadow to show the photo is "behind" the mat
        ctx.save();
        ctx.beginPath();
        ctx.rect(imgX, imgY, userImg.width, userImg.height);
        ctx.clip();
        ctx.shadowColor = "rgba(0,0,0,0.8)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(0,0,0,1)";
        ctx.strokeRect(
            imgX - 2,
            imgY - 2,
            userImg.width + 4,
            userImg.height + 4,
        );
        ctx.restore();

        // --- F. MITRE LINES (Wood Joints) ---
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(thickness, thickness);
        ctx.moveTo(totalW, 0);
        ctx.lineTo(totalW - thickness, thickness);
        ctx.moveTo(0, totalH);
        ctx.lineTo(thickness, totalH - thickness);
        ctx.moveTo(totalW, totalH);
        ctx.lineTo(totalW - thickness, totalH - thickness);
        ctx.strokeStyle = "rgba(0,0,0,0.4)";
        ctx.lineWidth = 1;
        ctx.stroke();
    }, [userImg, textureImg, thickness, matWidth]);

    // --- HANDLERS ---
    const handleUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (evt) => {
                const img = new Image();
                img.onload = () => setUserImg(img);
                img.src = evt.target.result;
            };
            reader.readAsDataURL(file);
        }
    };

    const download = () => {
        if (!canvasRef.current) return;
        const link = document.createElement("a");
        link.download = "framed-art.jpg";
        link.href = canvasRef.current.toDataURL("image/jpeg", 0.95);
        link.click();
    };

    // --- STYLES ---
    const styles = {
        page: {
            position: "fixed",
            inset: 0,
            backgroundColor: "#121212",
            display: "flex",
            flexDirection: "column",
            color: "white",
            fontFamily: "sans-serif",
        },
        canvasWrapper: {
            flex: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            overflow: "hidden",
            padding: "40px",
        },
        canvas: {
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            boxShadow: "0 30px 60px -10px rgba(0,0,0,0.6)",
        },
        controls: {
            backgroundColor: "#1e1e1e",
            padding: "20px",
            borderTop: "1px solid #333",
            display: "flex",
            gap: "30px",
            justifyContent: "center",
            alignItems: "center",
            flexWrap: "wrap",
        },
        sliderGroup: {
            display: "flex",
            flexDirection: "column",
            gap: "5px",
        },
    };

    return (
        <div style={styles.page}>
            <div style={styles.canvasWrapper}>
                {!userImg ? (
                    <div style={{ textAlign: "center", opacity: 0.5 }}>
                        <h2>Upload a Photo</h2>
                        <p>Ready to frame with Marie Louise style.</p>
                    </div>
                ) : (
                    <canvas ref={canvasRef} style={styles.canvas} />
                )}
            </div>

            <div style={styles.controls}>
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleUpload}
                    style={{
                        padding: "8px",
                        background: "#333",
                        borderRadius: "4px",
                        border: "1px solid #444",
                        color: "white",
                    }}
                />

                {userImg && (
                    <>
                        {/* Slider 1: Wood Frame */}
                        <div style={styles.sliderGroup}>
                            <label style={{ fontSize: "12px", color: "#aaa" }}>
                                Frame Thickness: {thickness}px
                            </label>
                            <input
                                type="range"
                                min="10"
                                max="200"
                                value={thickness}
                                onChange={(e) =>
                                    setThickness(Number(e.target.value))
                                }
                                style={{ cursor: "pointer" }}
                            />
                        </div>

                        {/* Slider 2: Inner Mat (Marie Louise) */}
                        <div style={styles.sliderGroup}>
                            <label style={{ fontSize: "12px", color: "#aaa" }}>
                                Inner Mat: {matWidth}px
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="300"
                                value={matWidth}
                                onChange={(e) =>
                                    setMatWidth(Number(e.target.value))
                                }
                                style={{ cursor: "pointer" }}
                            />
                        </div>

                        <button
                            onClick={download}
                            style={{
                                backgroundColor: "#2563eb",
                                color: "white",
                                border: "none",
                                padding: "10px 20px",
                                borderRadius: "6px",
                                fontWeight: "bold",
                                cursor: "pointer",
                            }}
                        >
                            Download
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default App;

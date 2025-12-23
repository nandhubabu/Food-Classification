import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { predictBase64, predictMultiFood } from '../api';
import { useAuth } from '../context/AuthContext';
import './UploadPredict.css';

const NutritionPanel = ({ nutrition, label }) => {
    const [portionSize, setPortionSize] = useState('medium');
    const [customMultiplier, setCustomMultiplier] = useState(1);
    
    if (!nutrition || !nutrition.calories) {
        return (
            <div className="nutrition-panel">
                <h3>Nutrition Info for {label}</h3>
                <p>No detailed nutrition data available for this item.</p>
            </div>
        );
    }

    // Portion size multipliers
    const portionMultipliers = {
        'small': 0.5,
        'medium': 1.0,
        'large': 1.5,
        'extra-large': 2.0,
        'custom': customMultiplier
    };

    const multiplier = portionMultipliers[portionSize];

    // Calculate adjusted nutrition values
    const adjustedCalories = Math.round(nutrition.calories * multiplier);
    const adjustedProtein = (nutrition.protein * multiplier).toFixed(1);
    const adjustedFat = (nutrition.fat * multiplier).toFixed(1);
    const adjustedCarbs = (nutrition.carbs * multiplier).toFixed(1);

    // Portion size descriptions
    const portionDescriptions = {
        'small': '🍽️ Side dish / Snack portion',
        'medium': '🍽️ Standard serving (Default)',
        'large': '🍽️ Large meal portion',
        'extra-large': '🍽️ Extra large / Sharing portion',
        'custom': '🍽️ Custom portion size'
    };

    return (
        <div className="nutrition-panel">
            <h3>Nutrition for: {label}</h3>
            
            <div className="portion-size-selector">
                <h4>📏 Select Portion Size</h4>
                <div className="portion-buttons">
                    <button 
                        className={`portion-btn ${portionSize === 'small' ? 'active' : ''}`}
                        onClick={() => setPortionSize('small')}
                    >
                        <span className="portion-icon">🥄</span>
                        <span className="portion-label">Small</span>
                        <span className="portion-percent">50%</span>
                    </button>
                    <button 
                        className={`portion-btn ${portionSize === 'medium' ? 'active' : ''}`}
                        onClick={() => setPortionSize('medium')}
                    >
                        <span className="portion-icon">🍽️</span>
                        <span className="portion-label">Medium</span>
                        <span className="portion-percent">100%</span>
                    </button>
                    <button 
                        className={`portion-btn ${portionSize === 'large' ? 'active' : ''}`}
                        onClick={() => setPortionSize('large')}
                    >
                        <span className="portion-icon">🍲</span>
                        <span className="portion-label">Large</span>
                        <span className="portion-percent">150%</span>
                    </button>
                    <button 
                        className={`portion-btn ${portionSize === 'extra-large' ? 'active' : ''}`}
                        onClick={() => setPortionSize('extra-large')}
                    >
                        <span className="portion-icon">🍱</span>
                        <span className="portion-label">XL</span>
                        <span className="portion-percent">200%</span>
                    </button>
                </div>
                
                <div className="custom-portion">
                    <label>
                        <input 
                            type="checkbox" 
                            checked={portionSize === 'custom'}
                            onChange={(e) => {
                                if (e.target.checked) setPortionSize('custom');
                                else setPortionSize('medium');
                            }}
                        />
                        Custom Multiplier
                    </label>
                    {portionSize === 'custom' && (
                        <div className="custom-slider-container">
                            <input 
                                type="range" 
                                min="0.25" 
                                max="3" 
                                step="0.25"
                                value={customMultiplier}
                                onChange={(e) => setCustomMultiplier(parseFloat(e.target.value))}
                                className="custom-multiplier-slider"
                            />
                            <span className="custom-value">×{customMultiplier.toFixed(2)}</span>
                        </div>
                    )}
                </div>
                
                <p className="portion-description">{portionDescriptions[portionSize]}</p>
            </div>

            <div className="nutrition-grid">
                <div className="nutrition-item calories">
                    <span className="nutrition-icon">🔥</span>
                    <div className="nutrition-value">
                        <strong>{adjustedCalories}</strong>
                        <span className="nutrition-unit">kcal</span>
                    </div>
                    <span className="nutrition-name">Calories</span>
                </div>
                <div className="nutrition-item protein">
                    <span className="nutrition-icon">💪</span>
                    <div className="nutrition-value">
                        <strong>{adjustedProtein}</strong>
                        <span className="nutrition-unit">g</span>
                    </div>
                    <span className="nutrition-name">Protein</span>
                </div>
                <div className="nutrition-item fat">
                    <span className="nutrition-icon">🧈</span>
                    <div className="nutrition-value">
                        <strong>{adjustedFat}</strong>
                        <span className="nutrition-unit">g</span>
                    </div>
                    <span className="nutrition-name">Fat</span>
                </div>
                <div className="nutrition-item carbs">
                    <span className="nutrition-icon">🌾</span>
                    <div className="nutrition-value">
                        <strong>{adjustedCarbs}</strong>
                        <span className="nutrition-unit">g</span>
                    </div>
                    <span className="nutrition-name">Carbs</span>
                </div>
            </div>
            
            {portionSize !== 'medium' && (
                <div className="portion-comparison">
                    <p className="comparison-note">
                        📊 Compared to standard serving: 
                        <strong className={multiplier > 1 ? 'more' : 'less'}>
                            {multiplier > 1 ? '+' : ''}{Math.round((multiplier - 1) * 100)}%
                        </strong> calories
                    </p>
                </div>
            )}

            <div className="nutrition-aspects">
                <div className="good">
                    <h4>✅ Good Aspects</h4>
                    <p>{nutrition.good_aspects}</p>
                </div>
                <div className="bad">
                    <h4>⚠️ Bad Aspects</h4>
                    <p>{nutrition.bad_aspects}</p>
                </div>
            </div>
            
            <p className="nutrition-disclaimer">
                💡 <strong>Note:</strong> Portion sizes are estimates based on standard servings. 
                Actual nutrition may vary based on preparation method and exact ingredients.
            </p>
        </div>
    );
};


const UploadPredict = () => {
    const { user } = useAuth();
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [predictions, setPredictions] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [topK, setTopK] = useState(5);
    const [topNutrition, setTopNutrition] = useState(null);
    const [topLabel, setTopLabel] = useState(null);
    const [mode, setMode] = useState('upload'); // 'upload' or 'camera'
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [confidenceThreshold, setConfidenceThreshold] = useState(0.5); // 50% default
    const [showSettings, setShowSettings] = useState(false);
    const [multiFoodMode, setMultiFoodMode] = useState(false);
    const [multiFoodResults, setMultiFoodResults] = useState(null);
    const [portionSize, setPortionSize] = useState('medium');
    
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);

    const onDrop = useCallback(acceptedFiles => {
        const file = acceptedFiles[0];
        if (!file) return;
        if (!/\.(png|jpg|jpeg)$/i.test(file.name)) {
            setError('Please select a .png, .jpg, or .jpeg file');
            return;
        }
        setError(null);
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
        onDrop,
        accept: 'image/*',
        multiple: false
    });

    // Camera functions
    const startCamera = async () => {
        try {
            setError(null);
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'environment' // Try to use back camera on mobile
                } 
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
                setIsCameraActive(true);
            }
        } catch (err) {
            setError('Failed to access camera. Please ensure camera permissions are granted.');
            console.error('Camera error:', err);
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsCameraActive(false);
    };

    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current) return;
        
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        
        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Draw the video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert canvas to blob
        canvas.toBlob((blob) => {
            if (blob) {
                const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
                setImageFile(file);
                setImagePreview(URL.createObjectURL(blob));
                stopCamera();
                setMode('upload'); // Switch back to upload mode to show preview
            }
        }, 'image/jpeg', 0.95);
    };

    const switchMode = (newMode) => {
        if (newMode === 'camera') {
            setMode('camera');
            startCamera();
            // Clear previous results when switching to camera
            setPredictions(null);
            setTopNutrition(null);
            setImagePreview(null);
            setImageFile(null);
        } else {
            stopCamera();
            setMode('upload');
        }
    };

    // Cleanup camera on unmount
    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    // Save prediction to database if user is logged in
    const savePredictionToHistory = async (predictionData) => {
        if (!user) {
            console.log('⏭️ User not logged in, skipping save');
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            console.log('⏭️ No token found, skipping save');
            return;
        }

        console.log('📤 Attempting to save prediction:', predictionData);

        try {
            const response = await fetch('http://localhost:5000/api/auth/history', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(predictionData)
            });

            const data = await response.json();
            console.log('📥 Save response:', response.status, data);

            if (response.ok) {
                console.log('✅ Prediction saved to history successfully');
            } else {
                console.error('❌ Failed to save prediction:', data.error || data);
                if (response.status === 401) {
                    console.log('🔒 Authentication failed - please log in again');
                }
            }
        } catch (err) {
            console.error('❌ Error saving prediction:', err);
        }
    };

    const handlePredict = async () => {
        if (!imageFile) { setError('Select an image first'); return; }
        try {
            setLoading(true);
            setError(null);
            setPredictions(null);
            setTopNutrition(null);
            setMultiFoodResults(null);
            
            // Read the file as base64
            const reader = new FileReader();
            const base64Promise = new Promise((resolve, reject) => {
                reader.onloadend = () => {
                    const base64 = reader.result.split(',')[1]; // Remove the data:image/...;base64, prefix
                    resolve(base64);
                };
                reader.onerror = reject;
            });
            reader.readAsDataURL(imageFile);
            
            const base64 = await base64Promise;
            
            if (multiFoodMode) {
                // Multi-food detection mode
                const data = await predictMultiFood(base64, topK, 2, 0.3);
                setMultiFoodResults(data);
                
                // Save multi-food prediction to history
                if (data && data.predictions && data.predictions.length > 0) {
                    await savePredictionToHistory({
                        predictedFood: 'Multi-Food Detection',
                        confidence: 1.0,
                        multiFoodMode: true,
                        multiFoodResults: {
                            predictions: data.predictions,
                            totalCalories: data.total_calories || 0
                        }
                    });
                }
            } else {
                // Single food detection mode
                const data = await predictBase64(base64, topK);
                if (data.error) {
                    setError(data.error);
                } else {
                    setPredictions(data.predictions || []);
                    setTopNutrition(data.top_nutrition || null);
                    setTopLabel(data.top_label || null);
                    
                    // Save single prediction to history
                    if (data.predictions && data.predictions.length > 0) {
                        const topPred = data.predictions[0];
                        if (topPred.probability >= confidenceThreshold) {
                            // Calculate adjusted calories based on portion size
                            const portionMultipliers = {
                                'small': 0.5,
                                'medium': 1.0,
                                'large': 1.5,
                                'extra-large': 2.0
                            };
                            const multiplier = portionMultipliers[portionSize] || 1.0;
                            const baseCalories = data.top_nutrition?.calories || 0;
                            const adjustedCalories = Math.round(baseCalories * multiplier);
                            
                            await savePredictionToHistory({
                                predictedFood: topPred.label,  // Fixed: API returns 'label' not 'class'
                                confidence: topPred.probability,
                                multiFoodMode: false,
                                portionSize: portionSize,
                                adjustedCalories: adjustedCalories
                            });
                        }
                    }
                }
            }
        } catch (e) {
            setError(String(e.message || e));
        } finally {
            setLoading(false);
        }
    };

    // Check if top prediction meets confidence threshold
    const meetsThreshold = predictions && predictions.length > 0 && predictions[0].probability >= confidenceThreshold;

    return (
        <div className="upload-predict-container">
            <div className="mode-toggle">
                <button 
                    className={`mode-btn ${mode === 'upload' ? 'active' : ''}`}
                    onClick={() => switchMode('upload')}
                >
                    📁 Upload Image
                </button>
                <button 
                    className={`mode-btn ${mode === 'camera' ? 'active' : ''}`}
                    onClick={() => switchMode('camera')}
                >
                    📷 Use Camera
                </button>
                <button 
                    className={`mode-btn settings-btn ${showSettings ? 'active' : ''}`}
                    onClick={() => setShowSettings(!showSettings)}
                    title="Settings"
                >
                    ⚙️ Settings
                </button>
            </div>

            {showSettings && (
                <div className="settings-panel">
                    <div className="settings-header">
                        <h3>⚙️ Prediction Settings</h3>
                        <button 
                            className="close-settings-btn"
                            onClick={() => setShowSettings(false)}
                            title="Close Settings"
                        >
                            ✕
                        </button>
                    </div>
                    
                    <div className="settings-grid">
                        {/* Multi-Food Detection */}
                        <div className="setting-card">
                            <div className="setting-header">
                                <div className="setting-icon">🍽️</div>
                                <div className="setting-title">
                                    <h4>Multi-Food Detection</h4>
                                    <p className="setting-subtitle">Detect multiple items in one image</p>
                                </div>
                                <label className="toggle-switch-container">
                                    <input
                                        type="checkbox"
                                        checked={multiFoodMode}
                                        onChange={(e) => setMultiFoodMode(e.target.checked)}
                                        className="toggle-checkbox"
                                    />
                                    <span className="toggle-switch"></span>
                                </label>
                            </div>
                            <div className="setting-content">
                                <div className={`status-badge ${multiFoodMode ? 'enabled' : 'disabled'}`}>
                                    {multiFoodMode ? '✅ Enabled' : '❌ Disabled'}
                                </div>
                                <p className="setting-description">
                                    {multiFoodMode 
                                        ? "Grid-based analysis will detect multiple food items in your image and calculate combined nutritional values."
                                        : "Only the primary food item will be detected in your image."
                                    }
                                </p>
                                {multiFoodMode && (
                                    <div className="feature-highlights">
                                        <div className="feature-item">
                                            <span className="feature-icon">🎯</span>
                                            <span>Detects up to 9 food items</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">📊</span>
                                            <span>Combined nutrition calculation</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">⚡</span>
                                            <span>Real-time grid analysis</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Confidence Threshold */}
                        <div className="setting-card">
                            <div className="setting-header">
                                <div className="setting-icon">📊</div>
                                <div className="setting-title">
                                    <h4>Confidence Threshold</h4>
                                    <p className="setting-subtitle">Minimum accuracy required</p>
                                </div>
                                <div className="threshold-value">{(confidenceThreshold * 100).toFixed(0)}%</div>
                            </div>
                            <div className="setting-content">
                                <input
                                    id="confidenceThreshold"
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={confidenceThreshold * 100}
                                    onChange={e => setConfidenceThreshold(Number(e.target.value) / 100)}
                                    className="threshold-slider"
                                />
                                <div className="slider-labels">
                                    <span>More predictions</span>
                                    <span>More accurate</span>
                                </div>
                                <p className="setting-description">
                                    Only show predictions when confidence is above this threshold. 
                                    Lower values show more results but may be less accurate.
                                </p>
                            </div>
                        </div>

                        {/* Top K Predictions */}
                        <div className="setting-card">
                            <div className="setting-header">
                                <div className="setting-icon">🔢</div>
                                <div className="setting-title">
                                    <h4>Number of Predictions</h4>
                                    <p className="setting-subtitle">How many results to show</p>
                                </div>
                                <div className="threshold-value">{topK}</div>
                            </div>
                            <div className="setting-content">
                                <div className="topk-buttons">
                                    {[1, 3, 5, 10].map(k => (
                                        <button
                                            key={k}
                                            className={`topk-btn ${topK === k ? 'active' : ''}`}
                                            onClick={() => setTopK(k)}
                                        >
                                            {k}
                                        </button>
                                    ))}
                                </div>
                                <p className="setting-description">
                                    Select how many top predictions you want to see for each food item.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Multi-Food Mode Info Banner */}
            {multiFoodMode && !showSettings && (
                <div className="mode-info-banner">
                    <div className="banner-icon">🍽️</div>
                    <div className="banner-content">
                        <h4>Multi-Food Detection Mode Active</h4>
                        <p>Your image will be analyzed using a 3x3 grid to detect multiple food items and calculate combined nutrition.</p>
                    </div>
                    <div className="banner-stats">
                        <span>📋 Up to 9 items</span>
                        <span>📊 Combined nutrition</span>
                    </div>
                </div>
            )}

            <div className="controls">
                {mode === 'upload' ? (
                    <div {...getRootProps()} className="file-input-wrapper">
                        <input {...getInputProps()} />
                        {isDragActive ? (
                            <p>Drop the image here ...</p>
                        ) : imageFile ? (
                            <p>{imageFile.name}</p>
                        ) : (
                            <p>Drag 'n' drop an image here, or click to select</p>
                        )}
                    </div>
                ) : (
                    <div className="camera-controls">
                        {isCameraActive ? (
                            <>
                                <button className="capture-btn" onClick={capturePhoto}>
                                    📸 Capture Photo
                                </button>
                                <button className="cancel-btn" onClick={() => switchMode('upload')}>
                                    ❌ Cancel
                                </button>
                            </>
                        ) : (
                            <p className="camera-loading">Starting camera...</p>
                        )}
                    </div>
                )}

                <div className="top-k-selector">
                    <label htmlFor="topK">Top K:</label>
                    <input
                        id="topK"
                        type="number"
                        min={1}
                        max={20}
                        value={topK}
                        onChange={e => setTopK(Number(e.target.value))}
                    />
                </div>
                <button onClick={handlePredict} disabled={loading || !imageFile}>
                    {loading ? 'Analyzing...' : 'Predict'}
                </button>
            </div>

            {error && <p className="error-message">{error}</p>}

            {mode === 'camera' && (
                <div className="camera-view">
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline
                        className="video-preview"
                    />
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                </div>
            )}

            {mode === 'upload' && (
                <div className="image-and-predictions-container">
                <div className="image-display">
                    {imagePreview && (
                        <>
                            <img src={imagePreview} alt="Upload preview" />
                            {imageFile && (
                                <div className="image-info">
                                    <p><strong>File:</strong> {imageFile.name}</p>
                                    <p><strong>Size:</strong> {(imageFile.size / 1024).toFixed(2)} KB</p>
                                    <p><strong>Type:</strong> {imageFile.type}</p>
                                </div>
                            )}
                        </>
                    )}
                </div>
                <div className="results-display">
                    {/* Multi-food results */}
                    {multiFoodResults && (
                        <div className="multi-food-results">
                            <div className="multi-food-header">
                                <h3>🍽️ Multi-Food Detection Results</h3>
                                <div className="detection-stats">
                                    <span className="stat-badge">
                                        <strong>{multiFoodResults.foods_detected}</strong> foods detected
                                    </span>
                                    <span className="stat-badge">
                                        <strong>{multiFoodResults.regions_analyzed}</strong> regions analyzed
                                    </span>
                                    <span className="stat-badge">
                                        <strong>{multiFoodResults.latency_ms}ms</strong> processing time
                                    </span>
                                </div>
                            </div>

                            <div className="detected-foods-grid">
                                {multiFoodResults.foods.map((food, index) => (
                                    <div key={index} className="food-card">
                                        <div className="food-rank">#{index + 1}</div>
                                        <div className="food-content">
                                            <h4 className="food-name">{food.label.replace(/_/g, ' ')}</h4>
                                            <div className="confidence-display">
                                                <span className="confidence-percentage">
                                                    {(food.probability * 100).toFixed(1)}%
                                                </span>
                                                <div className="mini-confidence-bar">
                                                    <div 
                                                        className="mini-bar-fill" 
                                                        style={{width: `${food.probability * 100}%`}}
                                                    ></div>
                                                </div>
                                            </div>
                                            {food.nutrition && food.nutrition.calories && (
                                                <div className="food-nutrition-mini">
                                                    <span>🔥 {food.nutrition.calories} kcal</span>
                                                    <span>💪 {food.nutrition.protein}g</span>
                                                    <span>🧈 {food.nutrition.fat}g</span>
                                                    <span>🌾 {food.nutrition.carbs}g</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {multiFoodResults.total_nutrition && multiFoodResults.total_nutrition.calories > 0 && (
                                <div className="total-nutrition-summary">
                                    <h4>📊 Combined Meal Nutrition</h4>
                                    <div className="total-nutrition-grid">
                                        <div className="total-nutrition-item calories-total">
                                            <span className="nutrition-icon">🔥</span>
                                            <div>
                                                <strong>{Math.round(multiFoodResults.total_nutrition.calories)}</strong>
                                                <span className="unit">kcal</span>
                                            </div>
                                            <span className="label">Total Calories</span>
                                        </div>
                                        <div className="total-nutrition-item protein-total">
                                            <span className="nutrition-icon">💪</span>
                                            <div>
                                                <strong>{multiFoodResults.total_nutrition.protein.toFixed(1)}</strong>
                                                <span className="unit">g</span>
                                            </div>
                                            <span className="label">Protein</span>
                                        </div>
                                        <div className="total-nutrition-item fat-total">
                                            <span className="nutrition-icon">🧈</span>
                                            <div>
                                                <strong>{multiFoodResults.total_nutrition.fat.toFixed(1)}</strong>
                                                <span className="unit">g</span>
                                            </div>
                                            <span className="label">Fat</span>
                                        </div>
                                        <div className="total-nutrition-item carbs-total">
                                            <span className="nutrition-icon">🌾</span>
                                            <div>
                                                <strong>{multiFoodResults.total_nutrition.carbs.toFixed(1)}</strong>
                                                <span className="unit">g</span>
                                            </div>
                                            <span className="label">Carbs</span>
                                        </div>
                                    </div>
                                    <p className="total-nutrition-note">
                                        💡 <strong>Note:</strong> Total nutrition is the sum of all detected food items based on standard servings.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                    
                    {/* Single food results */}
                    {predictions && predictions.length > 0 && !multiFoodResults && (
                        <>
                            {meetsThreshold ? (
                                <div className="predictions-list">
                                    <h3>Top Predictions</h3>
                                    <div className="prediction-info">
                                        <p className="confidence-note">
                                            <strong>Most Confident:</strong> {predictions[0].label.replace(/_/g, ' ')} 
                                            ({(predictions[0].probability * 100).toFixed(2)}%)
                                        </p>
                                        <p className="info-text">
                                            The AI model analyzed your image and identified it as most likely being 
                                            <strong> {predictions[0].label.replace(/_/g, ' ')}</strong>.
                                        </p>
                                    </div>
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Rank</th>
                                                <th>Food Item</th>
                                                <th>Confidence</th>
                                                <th>Bar</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {predictions.map((p, i) => (
                                                <tr key={i} className={i === 0 ? 'top-prediction' : ''}>
                                                    <td>{i + 1}</td>
                                                    <td>{p.label.replace(/_/g, ' ')}</td>
                                                    <td>{(p.probability * 100).toFixed(2)}%</td>
                                                    <td>
                                                        <div className="confidence-bar-container">
                                                            <div 
                                                                className="confidence-bar" 
                                                                style={{width: `${p.probability * 100}%`}}
                                                            ></div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    <p className="disclaimer">
                                        <strong>Note:</strong> Predictions are based on a deep learning model trained on the Food-101 dataset. 
                                        Results may vary depending on image quality, lighting, and angle.
                                    </p>
                                </div>
                            ) : (
                                <div className="low-confidence-message">
                                    <div className="warning-icon">⚠️</div>
                                    <h3>Unable to Identify Food with Confidence</h3>
                                    <p className="main-message">
                                        The AI model could not reliably identify the food in this image.
                                    </p>
                                    <div className="suggestion-box">
                                        <h4>Suggestions to improve accuracy:</h4>
                                        <ul>
                                            <li>📸 Take a clearer photo with better lighting</li>
                                            <li>🎯 Get closer to the food item</li>
                                            <li>🔆 Ensure the food is well-lit and in focus</li>
                                            <li>🍽️ Photograph the food from directly above or at eye level</li>
                                            <li>🚫 Avoid images with multiple food items</li>
                                        </ul>
                                    </div>
                                    <div className="confidence-info">
                                        <p>
                                            <strong>Top prediction:</strong> {predictions[0].label.replace(/_/g, ' ')} 
                                            <span className="low-confidence-value">
                                                ({(predictions[0].probability * 100).toFixed(2)}% confidence)
                                            </span>
                                        </p>
                                        <p className="threshold-note">
                                            Current threshold: {(confidenceThreshold * 100).toFixed(0)}%. 
                                            You can adjust this in settings (⚙️).
                                        </p>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
            )}
            
            {topNutrition && mode === 'upload' && meetsThreshold && <NutritionPanel nutrition={topNutrition} label={topLabel} />}

        </div>
    );
}

export default UploadPredict;


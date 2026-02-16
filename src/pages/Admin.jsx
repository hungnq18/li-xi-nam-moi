import { useEffect, useState } from 'react';
import './Admin.css';

const Admin = ({ prizes, setPrizes }) => {
    const [localPrizes, setLocalPrizes] = useState(prizes);

    useEffect(() => {
        setLocalPrizes(prizes);
    }, [prizes]);

    const updatePrizeLabel = (index, newLabel) => {
        const newPrizes = [...localPrizes];
        newPrizes[index].label = newLabel;
        setLocalPrizes(newPrizes);
    };

    const updatePrizeChance = (index, newChance) => {
        const newPrizes = [...localPrizes];
        newPrizes[index].chance = parseFloat(newChance) || 0;
        setLocalPrizes(newPrizes);
    };

    const handleSave = () => {
        setPrizes(localPrizes);
        localStorage.setItem('lucky_wheel_prizes', JSON.stringify(localPrizes));
        alert('Đã lưu cấu hình thành công!');
    };

    const totalChance = localPrizes.reduce((sum, p) => sum + p.chance, 0);

    return (
        <div className="admin-container">
            <header className="admin-header">
                <h1>⚙️ QUẢN TRỊ VÒNG QUAY ⚙️</h1>
                <a href="#/" className="back-link">Về trang chủ</a>
            </header>

            <main className="admin-main">
                <div className="admin-card">
                    <h3>Cấu hình giải thưởng và tỉ lệ</h3>
                    <p className="total-info">Tổng tỉ lệ: <span className={Math.abs(totalChance - 100) > 0.01 ? 'error' : 'success'}>{totalChance.toFixed(3)}%</span></p>

                    <div className="admin-prize-list">
                        <div className="admin-prize-header">
                            <span>Thứ tự</span>
                            <span>Mệnh giá / Tên</span>
                            <span>Tỉ lệ (%)</span>
                        </div>
                        {localPrizes.map((prize, index) => (
                            <div key={index} className="admin-prize-item">
                                <span className="index">#{index + 1}</span>
                                <input
                                    type="text"
                                    value={prize.label}
                                    onChange={(e) => updatePrizeLabel(index, e.target.value)}
                                />
                                <input
                                    type="number"
                                    value={prize.chance}
                                    step="0.001"
                                    onChange={(e) => updatePrizeChance(index, e.target.value)}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="admin-actions">
                        <button className="save-button" onClick={handleSave}>LƯU CẤU HÌNH</button>
                        {Math.abs(totalChance - 100) > 0.01 && (
                            <p className="warning-text">⚠️ Cảnh báo: Tổng tỉ lệ nên là 100%</p>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Admin;

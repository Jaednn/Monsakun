// Halaman utama bermain Monsakun (Presentation Layer).
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import { useGameSoal } from '../hooks/useGameSoal.js';
import NavBar from '../components/NavBar.jsx';
import GameBoard from '../components/GameBoard.jsx';

export default function Main() {
  const { soalId } = useParams();
  const navigate = useNavigate();
  const game = useGameSoal({ soalId });
  const [levelSoalList, setLevelSoalList] = useState([]);

  useEffect(() => {
    if (!game.soal?.level) return;
    apiFetch(`/api/soal?level=${game.soal.level}`)
      .then(setLevelSoalList)
      .catch(() => {});
  }, [game.soal?.level]);

  const nextSoalId = useMemo(() => {
    const idx = levelSoalList.findIndex((s) => String(s.id) === String(soalId));
    if (idx >= 0 && idx + 1 < levelSoalList.length) {
      return levelSoalList[idx + 1].id;
    }
    return null;
  }, [levelSoalList, soalId]);

  const handleGantiSoal = () => {
    const candidates = levelSoalList.filter((s) => String(s.id) !== String(soalId));
    if (candidates.length === 0) {
      navigate(`/level/${game.soal?.level || 1}`);
      return;
    }
    const randomNext = candidates[Math.floor(Math.random() * candidates.length)];
    navigate(`/main/${randomNext.id}`);
  };

  return (
    <div className="min-h-screen bg-monsakun-cream">
      <NavBar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <GameBoard
          game={game}
          onKembali={() => navigate(`/level/${game.soal?.level || 1}`)}
          onGantiSoal={handleGantiSoal}
          onKeluar={() => navigate('/beranda')}
          onNextSoal={
            nextSoalId
              ? () => navigate(`/main/${nextSoalId}`)
              : () => navigate(`/level/${game.soal?.level || 1}`)
          }
        />
      </main>
    </div>
  );
}

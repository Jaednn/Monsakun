// Papan permainan interaktif Monsakun (Presentation Layer).
// Seluruh logika state, acak kartu, validasi bentuk, dan submit API tetap di hook useGameSoal.
import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import Mascot from './Mascot.jsx';
import CardShape from './CardShape.jsx';

// Isi kartu kalimat (dipakai oleh kartu di Bank Kartu dan bayangan DragOverlay).
function CardBody({ card, showLabel = false }) {
  const isHasil = card.bentuk === 'hasil';

  return (
    <>
      <div className="flex items-center justify-between gap-2 mb-1">
        <span
          className={`text-xs font-extrabold uppercase tracking-wider ${
            isHasil ? 'text-monsakun-resultText' : 'text-monsakun-eventText'
          }`}
        >
          {isHasil ? 'Hasil' : 'Kejadian'}
        </span>
        {showLabel && (
          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-white/85 text-monsakun-ink border border-slate-300">
            {card.label}
          </span>
        )}
      </div>
      <p
        className={`text-[15px] font-bold leading-snug break-words ${
          isHasil ? 'text-amber-950' : 'text-sky-950'
        }`}
      >
        {card.teks}
      </p>
    </>
  );
}

// Kartu kalimat berbentuk Kejadian (tab kiri biru) atau pita Hasil (ujung lancip kanan kuning).
// Label huruf A–F hanya muncul saat mode pratinjau guru (showLabel = true).
function DraggableCard({ card, isSelected, onSelect, showLabel = false }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `card-${card.label}`,
    data: { label: card.label },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={() => onSelect(card.label)}
      className={`h-full touch-none cursor-grab active:cursor-grabbing select-none ${
        isDragging
          ? 'opacity-30'
          : isSelected
          ? 'scale-[1.02] transition-transform duration-150'
          : 'hover:-translate-y-0.5 transition-transform duration-150'
      }`}
    >
      <CardShape jenis={card.bentuk} selected={isSelected} className="min-h-[124px] h-full flex flex-col justify-center">
        <CardBody card={card} showLabel={showLabel} />
      </CardShape>
    </div>
  );
}

// Slot blank kosong/terisi dengan bentuk & warna yang sesuai jenis kartu.
// Kartu yang sudah terpasang juga bisa diseret kembali ke Bank Kartu atau dipindah ke slot lain.
function DroppableBlank({ index, card, canTapPlace, onTapPlace, onEject, showLabel = false }) {
  const isHasil = index === 2;
  const jenis = isHasil ? 'hasil' : 'kejadian';
  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `blank-${index}`,
    data: { blankIndex: index },
  });
  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    isDragging,
  } = useDraggable({
    id: `placed-${index}`,
    data: { label: card?.label, fromBlank: index },
    disabled: !card,
  });

  const slotTitle = isHasil ? '3 · Hasil' : `${index + 1} · Kejadian ${index + 1}`;

  const slotCard = (
    <CardShape
      jenis={jenis}
      dashed={!card}
      selected={isOver || (canTapPlace && !card)}
      className="min-h-[124px] h-full flex flex-col justify-center"
    >
      {card ? (
        <div className="min-h-[84px] flex flex-col justify-center">
          <span
            className={`text-xs font-extrabold uppercase tracking-wider mb-0.5 ${
              isHasil ? 'text-monsakun-resultText' : 'text-monsakun-eventText'
            }`}
          >
            {isHasil ? 'Hasil' : 'Kejadian'}
          </span>
          <p className={`text-[15px] font-bold leading-snug break-words ${isHasil ? 'text-amber-950' : 'text-sky-950'}`}>
            {showLabel ? `[${card.label}] ${card.teks}` : card.teks}
          </p>
        </div>
      ) : (
        <div
          className={`min-h-[84px] flex flex-col justify-center text-[15px] font-bold leading-snug ${
            isHasil ? 'text-monsakun-resultText' : 'text-monsakun-eventText'
          }`}
        >
          <span className="text-xs font-extrabold uppercase tracking-wider opacity-80 mb-0.5">
            + {isHasil ? 'Hasil' : 'Kejadian'}
          </span>
          <span>
            {canTapPlace
              ? 'Klik untuk memasang kartu'
              : isHasil
              ? 'Pilih kartu Hasil'
              : 'Pilih kartu Kejadian'}
          </span>
        </div>
      )}
    </CardShape>
  );

  return (
    <div className="flex flex-col gap-1.5 h-full">
      <div className="flex items-center justify-between gap-1.5 min-h-[26px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`w-6 h-6 shrink-0 rounded-full text-xs font-display font-extrabold flex items-center justify-center ${
              isHasil
                ? 'bg-amber-200 text-monsakun-resultText'
                : 'bg-sky-200 text-monsakun-eventText'
            }`}
          >
            {index + 1}
          </span>
          <span
            className={`text-xs font-extrabold truncate ${
              isHasil ? 'text-monsakun-resultText' : 'text-monsakun-eventText'
            }`}
          >
            {isHasil ? 'Hasil' : `Kejadian ${index + 1}`}
          </span>
        </div>

        {card && (
          <button
            type="button"
            onClick={() => onEject(index)}
            className="shrink-0 whitespace-nowrap px-2 py-0.5 text-xs font-bold rounded-lg bg-white border-2 border-slate-200 text-monsakun-muted hover:text-rose-600 hover:border-rose-300"
          >
            Lepas ×
          </button>
        )}
      </div>

      <div
        ref={setDropRef}
        onClick={() => canTapPlace && onTapPlace(index)}
        className={`flex-1 transition ${isOver ? 'scale-[1.01]' : ''} ${
          canTapPlace && !card ? 'cursor-pointer' : ''
        }`}
        aria-label={slotTitle}
      >
        {card ? (
          <div
            ref={setDragRef}
            {...listeners}
            {...attributes}
            className={`h-full touch-none cursor-grab active:cursor-grabbing select-none ${
              isDragging ? 'opacity-30' : ''
            }`}
          >
            {slotCard}
          </div>
        ) : (
          slotCard
        )}
      </div>
    </div>
  );
}

// Area Bank Kartu yang juga menerima kartu yang diseret keluar dari Ceritamu.
function DroppableBank({ isDraggingFromBlank, children }) {
  const { setNodeRef, isOver } = useDroppable({
    id: 'bank-kartu',
    data: { isBank: true },
  });

  return (
    <div
      ref={setNodeRef}
      className={`lg:col-span-5 card-warm p-5 space-y-3 transition ${
        isOver && isDraggingFromBlank ? 'ring-2 ring-sky-400 bg-sky-50/40' : ''
      }`}
    >
      {children}
    </div>
  );
}

export default function GameBoard({
  game,
  onKembali,
  onGantiSoal,
  onKeluar,
  onNextSoal,
  isPreview = false,
}) {
  const [activeDrag, setActiveDrag] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 5 } })
  );

  const handleDragStart = ({ active }) => {
    const label = active?.data?.current?.label || null;
    const fromBlank = active?.data?.current?.fromBlank ?? null;
    setActiveDrag(label ? { label, fromBlank } : null);
  };

  const handleDragCancel = () => {
    setActiveDrag(null);
  };

  const handleDragEnd = (event) => {
    setActiveDrag(null);
    const { active, over } = event;
    const label = active?.data?.current?.label;
    const fromBlank = active?.data?.current?.fromBlank;
    if (!label) return;

    const targetBlank = over?.data?.current?.blankIndex;
    if (Number.isInteger(targetBlank)) {
      if (targetBlank !== fromBlank) {
        game.placeCard(label, targetBlank);
      }
      return;
    }

    // Jika kartu berasal dari slot Ceritamu dan dilepas ke Bank Kartu / di luar slot, kembalikan ke Bank Kartu.
    if (Number.isInteger(fromBlank)) {
      game.ejectBlank(fromBlank);
    }
  };

  if (game.loading) {
    return (
      <div className="card-warm p-10 text-center text-sm font-bold text-monsakun-muted">
        Menyiapkan kartu cerita...
      </div>
    );
  }

  if (game.error && !game.soal) {
    return (
      <div className="card-warm p-6 border-rose-300 bg-rose-50 space-y-3">
        <p className="text-sm font-bold text-rose-700">{game.error}</p>
        <div className="flex gap-2">
          <button type="button" onClick={game.loadSoal} className="btn-primary text-sm">
            Coba Lagi
          </button>
          {onKembali && (
            <button type="button" onClick={onKembali} className="btn-secondary text-sm">
              Kembali
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!game.soal) return null;

  const filledCount = game.blanks.filter(Boolean).length;
  const mascotMood =
    game.mascotTone === 'success'
      ? 'senang'
      : game.mascotTone === 'error' || game.mascotTone === 'warning'
      ? 'cobaLagi'
      : 'ramah';

  const bubbleStyle = {
    info: 'bg-amber-50 border-amber-300 shadow-[0_4px_0_#FCD34D] text-amber-950',
    warning: 'bg-amber-50 border-amber-400 shadow-[0_4px_0_#F59E0B] text-amber-950',
    error: 'bg-rose-50 border-rose-300 shadow-[0_4px_0_#FDA4AF] text-rose-900',
    success: 'bg-emerald-50 border-emerald-400 shadow-[0_4px_0_#34D399] text-emerald-950',
  }[game.mascotTone];

  const activeDragCard = activeDrag?.label ? game.opsiMap.get(activeDrag.label) : null;
  const isDraggingFromBlank = Number.isInteger(activeDrag?.fromBlank);

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-4">
        {/* Bar Navigasi Atas */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {onKembali && (
              <button type="button" onClick={onKembali} className="btn-secondary py-1.5 text-sm">
                ← Kembali
              </button>
            )}
            {onGantiSoal && (
              <button type="button" onClick={onGantiSoal} className="btn-secondary py-1.5 text-sm">
                Ganti Soal
              </button>
            )}
          </div>

          <span className="px-3.5 py-1.5 rounded-full bg-monsakun-eventFill border-2 border-sky-200 text-monsakun-eventText font-display font-bold text-xs">
            {isPreview
              ? 'MODE PRATINJAU GURU'
              : `Level ${game.soal.level} • Soal #${game.soal.urutan}`}
          </span>

          {onKeluar && (
            <button type="button" onClick={onKeluar} className="btn-secondary py-1.5 text-sm">
              Keluar
            </button>
          )}
        </div>

        {/* Banner Hitungan Misi */}
        <div className="bg-monsakun-blue rounded-3xl p-5 md:p-6 border-2 border-monsakun-blueEdge shadow-[0_5px_0_#1D4ED8] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 text-white max-w-2xl">
            <p className="text-sm font-extrabold uppercase tracking-wider text-yellow-200">
              Level {game.soal.level} • Kelas {game.soal.kelas}
            </p>
            <h1 className="font-display font-extrabold text-2xl md:text-3xl leading-tight">
              Susun cerita yang cocok!
            </h1>
            <p className="text-base md:text-xl text-white/95 font-bold leading-snug">
              {game.soal.instruksi}
            </p>
          </div>

          <div className="px-6 py-3.5 rounded-2xl bg-monsakun-yellow border-2 border-amber-500 shadow-[0_4px_0_#D97706] flex items-center gap-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
              Hitungan
            </span>
            <span className="font-display font-extrabold text-3xl md:text-4xl text-monsakun-ink tracking-wide">
              {game.soal.ekspresi}
            </span>
          </div>
        </div>

        {/* Balon Kata Maskot Sakun — di atas papan Ceritamu & Bank kartu */}
        <div className={`w-full px-5 py-4 rounded-3xl border-2 flex flex-wrap items-center justify-between gap-4 animate-pop ${bubbleStyle}`}>
          <div className="flex items-center gap-4 min-w-0">
            <Mascot mood={mascotMood} size={56} className="shrink-0" />
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider opacity-75">
                Sakun berkata
              </p>
              <p className="text-base md:text-lg font-bold leading-snug">{game.mascotMessage}</p>
            </div>
          </div>
          {game.result?.benar && (
            <p className="ml-auto shrink-0 text-right font-display font-extrabold text-amber-600 text-base md:text-lg">
              {'★'.repeat(game.result.bintang)}
              {'☆'.repeat(3 - game.result.bintang)} ({game.result.bintang}/3 bintang)
            </p>
          )}
        </div>

        {/* Kartu Perayaan saat seluruh soal level selesai */}
        {game.result?.level_selesai && !isPreview && (
          <div className="w-full p-5 rounded-3xl border-[3px] border-amber-300 bg-amber-50 shadow-[0_5px_0_#F59E0B] text-center space-y-2 animate-pop">
            <div className="flex justify-center">
              <Mascot mood="senang" size={68} />
            </div>
            <h3 className="font-display font-extrabold text-xl text-monsakun-ink">
              {game.result.level_berikutnya_terbuka
                ? `Hore! Level ${game.soal.level} selesai!`
                : `Hebat! Semua soal Level ${game.soal.level} tamat!`}
            </h3>
            <p className="text-sm font-semibold text-monsakun-muted">
              {game.result.level_berikutnya_terbuka
                ? `Level ${game.soal.level + 1} sekarang sudah terbuka untukmu.`
                : 'Kamu berhasil menyelesaikan seluruh tantangan di level ini!'}
            </p>
            {onKeluar && (
              <button type="button" onClick={onKeluar} className="btn-primary text-sm mt-1">
                Ke Beranda →
              </button>
            )}
          </div>
        )}

        {/* Papan 2 Kolom: Ceritamu (kiri) & Bank Kartu (kanan) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Kolom Kiri: Ceritamu */}
          <div className="lg:col-span-7 card-warm p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-extrabold text-xl text-monsakun-ink">Ceritamu</h2>
                <p className="text-sm text-monsakun-muted font-semibold">
                  Susun 2 kartu Kejadian dan 1 kartu Hasil yang cocok.
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 ${
                  filledCount === 3
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : 'bg-monsakun-eventFill border-sky-200 text-monsakun-eventText'
                }`}
              >
                {filledCount} dari 3 terisi
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
              {[0, 1, 2].map((idx) => (
                <DroppableBlank
                  key={idx}
                  index={idx}
                  card={game.blanks[idx] ? game.opsiMap.get(game.blanks[idx]) : null}
                  canTapPlace={Boolean(game.selectedLabel)}
                  onTapPlace={game.clickBlank}
                  onEject={game.ejectBlank}
                  showLabel={isPreview}
                />
              ))}
            </div>
          </div>

          {/* Kolom Kanan: Bank Kartu */}
          <DroppableBank isDraggingFromBlank={isDraggingFromBlank}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-extrabold text-xl text-monsakun-ink">Bank kartu</h2>
              <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-monsakun-muted">
                {game.availableCards.length} kartu tersisa
              </span>
            </div>
            <p className="text-sm text-monsakun-muted font-semibold">
              Seret kartu ke kotak kiri, atau <strong>klik kartu</strong> lalu{' '}
              <strong>klik kotak tujuan</strong>.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 items-stretch">
              {game.availableCards.length === 0 ? (
                <div className="sm:col-span-2 p-6 border-2 border-dashed border-monsakun-border rounded-2xl text-sm font-semibold text-monsakun-muted text-center bg-monsakun-cream">
                  Semua kartu sedang terpasang di Ceritamu.
                </div>
              ) : (
                game.availableCards.map((card) => (
                  <DraggableCard
                    key={card.label}
                    card={card}
                    isSelected={game.selectedLabel === card.label}
                    onSelect={game.selectOrPlaceCard}
                    showLabel={isPreview}
                  />
                ))
              )}
            </div>
          </DroppableBank>
        </div>

        {/* Bar Aksi Bawah */}
        <div className="card-warm px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-bold text-monsakun-muted">
            {game.error ? (
              <span className="text-rose-600">{game.error}</span>
            ) : filledCount < 3 ? (
              'Isi ketiga kotak cerita untuk memeriksa jawabanmu.'
            ) : game.result?.benar ? (
              'Ceritamu sudah cocok! Lanjut ke soal berikutnya.'
            ) : (
              'Semua kotak sudah terisi. Yuk tekan Cek Soal!'
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={game.submitJawaban}
              disabled={!game.allFilled || game.submitting}
              className="btn-primary text-sm"
            >
              {game.submitting ? 'Memeriksa...' : 'Cek Soal!'}
            </button>

            {game.result?.benar && onNextSoal && (
              <button
                type="button"
                onClick={onNextSoal}
                className="btn-secondary text-sm border-emerald-400 text-emerald-700 shadow-[0_4px_0_#6EE7B7]"
              >
                Soal Berikutnya →
              </button>
            )}
          </div>
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {activeDragCard ? (
          <div className="pointer-events-none select-none cursor-grabbing will-change-transform">
            <CardShape
              jenis={activeDragCard.bentuk}
              selected
              className="min-h-[124px] flex flex-col justify-center"
            >
              <CardBody card={activeDragCard} showLabel={isPreview} />
            </CardShape>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

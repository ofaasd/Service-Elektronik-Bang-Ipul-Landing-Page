import React, { useState, useEffect, useCallback } from 'react';
import { ContactInfo, ServiceTrackingResult } from '../types';
import { trackService } from '../services/api';

interface TrackingProps {
  initialCode?: string;
  contactInfo: ContactInfo;
}

const STEPS = [
  { key: 'diterima', step: 1, label: 'Diterima', icon: 'fa-box-open' },
  { key: 'perbaikan', step: 2, label: 'Perbaikan', icon: 'fa-screwdriver-wrench' },
  { key: 'selesai', step: 3, label: 'Selesai', icon: 'fa-circle-check' },
  { key: 'diambil', step: 4, label: 'Diambil', icon: 'fa-handshake' },
];

const formatIDR = (val: number | null) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(val || 0);

const Tracking: React.FC<TrackingProps> = ({ initialCode = '', contactInfo }) => {
  const [codeInput, setCodeInput] = useState(initialCode);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ServiceTrackingResult | null>(null);

  const performLookup = useCallback(async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) {
      setError('Silakan masukkan kode servis yang tertera pada nota Anda.');
      return;
    }

    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await trackService(clean);
      setResult(data);
      // Keep URL hash synced so customer can bookmark/share tracking link
      window.history.replaceState(null, '', `#cek?kode=${encodeURIComponent(data.serviceCode)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memeriksa status servis. Pastikan kode benar.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      setCodeInput(initialCode.toUpperCase());
      performLookup(initialCode);
    }
  }, [initialCode, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(codeInput);
  };

  const getStatusBadgeClass = (status: ServiceTrackingResult['status']) => {
    switch (status) {
      case 'diterima':
        return 'bg-slate-200 text-slate-800';
      case 'perbaikan':
        return 'bg-amber-100 text-amber-800';
      case 'selesai':
        return 'bg-emerald-100 text-emerald-800';
      case 'diambil':
        return 'bg-blue-100 text-blue-900';
      case 'batal':
        return 'bg-rose-100 text-rose-800';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const waAskUrl = result
    ? `${contactInfo.whatsappUrl}?text=${encodeURIComponent(
        `Halo Bang Ipul, saya ingin menanyakan status servis kode *${result.serviceCode}* (${result.itemName}).`
      )}`
    : contactInfo.whatsappUrl;

  return (
    <div className="pt-28 pb-20 px-4 md:px-8 bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-block px-4 py-1.5 bg-blue-100 text-blue-900 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
            <i className="fas fa-qrcode mr-1.5"></i> Pelacakan Servis
          </span>
          <h2 className="heading-font text-3xl md:text-5xl text-blue-950 mb-3">
            Cek Status Barang Servis
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto text-sm md:text-base">
            Masukkan <strong>Kode Servis</strong> dari nota penerimaan Anda (atau scan QR Code pada nota) untuk melihat progres pengerjaan & total biaya.
          </p>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-4 md:p-6 shadow-lg border border-slate-100 mb-8">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="Contoh: BI-2612-K8P4"
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-mono font-bold tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-blue-900"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3.5 bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> Mencari...
                </>
              ) : (
                <>
                  <i className="fas fa-search"></i> Cek Sekarang
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-3 text-center sm:text-left">
            <i className="fas fa-shield-halved mr-1"></i> Nomor HP pelanggan otomatis disamarkan demi privasi.
          </p>
        </form>

        {/* Error Alert */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-5 flex items-start gap-3 mb-6">
            <i className="fas fa-circle-exclamation text-rose-600 mt-0.5 text-lg"></i>
            <div>
              <h4 className="font-bold text-sm mb-0.5">Data Tidak Ditemukan</h4>
              <p className="text-sm opacity-90">{error}</p>
            </div>
          </div>
        )}

        {/* Result Card */}
        {result && (
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-slideUp">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-950 to-blue-900 text-white p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-widest text-blue-200 mb-1">Kode Servis</div>
                <div className="text-2xl md:text-3xl font-mono font-extrabold tracking-wider">{result.serviceCode}</div>
                <div className="text-xs text-blue-200 mt-1">
                  Masuk: {result.receivedAtFormatted}
                </div>
              </div>
              <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold self-start sm:self-center ${getStatusBadgeClass(result.status)}`}>
                <span className={`w-2 h-2 rounded-full ${result.status === 'selesai' ? 'bg-emerald-600 animate-pulse' : 'bg-current'}`}></span>
                {result.statusLabel}
              </span>
            </div>

            <div className="p-6 md:p-8 space-y-8">
              {/* Progress Stepper */}
              {result.status !== 'batal' ? (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Progres Pengerjaan</h4>
                  <div className="grid grid-cols-4 gap-2">
                    {STEPS.map((st) => {
                      const done = result.step >= st.step;
                      const current = result.step === st.step;
                      return (
                        <div key={st.key} className="flex flex-col items-center text-center">
                          <div
                            className={`w-11 h-11 md:w-12 md:h-12 rounded-2xl flex items-center justify-center text-base md:text-lg mb-2 transition-all ${
                              done
                                ? current
                                  ? 'bg-amber-500 text-white shadow-lg shadow-amber-200 scale-105'
                                  : 'bg-blue-900 text-white'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            <i className={`fas ${st.icon}`}></i>
                          </div>
                          <span className={`text-[11px] md:text-xs font-bold ${done ? 'text-blue-950' : 'text-slate-400'}`}>
                            {st.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-rose-800 text-sm font-semibold">
                  <i className="fas fa-ban mr-2"></i> Servis ini berstatus <strong>Dibatalkan</strong>. Hubungi kami untuk informasi lebih lanjut.
                </div>
              )}

              {/* Total Biaya / Payment Panel */}
              {result.showCost ? (
                <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-5 md:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                        Total Biaya Servis
                      </span>
                      <div className="text-3xl font-extrabold text-emerald-900 mt-0.5">
                        {formatIDR(result.totalCost)}
                      </div>
                    </div>
                    <span
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider self-start sm:self-center ${
                        result.paymentStatus === 1
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}
                    >
                      <i className={`fas ${result.paymentStatus === 1 ? 'fa-check-circle' : 'fa-clock'} mr-1.5`}></i>
                      {result.paymentLabel}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm text-emerald-900/90 border-t border-emerald-200 pt-3">
                    <div className="flex justify-between">
                      <span>Biaya Jasa / Servis</span>
                      <span className="font-semibold">{formatIDR(result.serviceCost)}</span>
                    </div>
                    {(result.sparepartCost || 0) > 0 && (
                      <div className="flex justify-between">
                        <span>Biaya Sparepart</span>
                        <span className="font-semibold">{formatIDR(result.sparepartCost)}</span>
                      </div>
                    )}
                    {(result.warrantyDays || 0) > 0 && (
                      <div className="flex justify-between pt-2 text-xs text-emerald-800">
                        <span><i className="fas fa-shield-halved mr-1"></i> Garansi Servis</span>
                        <span className="font-bold">{result.warrantyDays} Hari</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-sm text-blue-900 flex items-start gap-3">
                  <i className="fas fa-info-circle text-blue-700 mt-0.5"></i>
                  <div>
                    <strong>Barang masih dalam proses {result.statusLabel.toLowerCase()}.</strong> Total biaya servis akan ditampilkan di halaman ini setelah pengerjaan selesai.
                  </div>
                </div>
              )}

              {/* Detail Barang & Keluhan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                {result.image && (
                  <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 h-56 sm:h-auto">
                    <img src={result.image} alt={result.itemName} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className={`space-y-3 text-sm ${result.image ? '' : 'sm:col-span-2'}`}>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Detail Barang</h4>
                  <div>
                    <div className="text-xs text-slate-400">Nama Barang</div>
                    <div className="font-bold text-blue-950 text-base">{result.itemName}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="text-xs text-slate-400">Jenis</div>
                      <div className="font-semibold text-slate-700">{result.deviceType}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Merk</div>
                      <div className="font-semibold text-slate-700">{result.brand}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="text-xs text-slate-400">Pelanggan</div>
                      <div className="font-semibold text-slate-700">{result.customerName}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">No. HP</div>
                      <div className="font-mono text-slate-700">{result.customerPhoneMasked}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Keluhan Awal</div>
                    <div className="text-slate-700">{result.complaint}</div>
                  </div>
                  {result.damageDetail && (
                    <div>
                      <div className="text-xs text-slate-400">Hasil Pengecekan / Tindakan</div>
                      <div className="text-slate-800 font-medium bg-slate-50 p-3 rounded-xl border border-slate-100 mt-1">
                        {result.damageDetail}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Timeline Logs */}
              {result.logs.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Riwayat Status</h4>
                  <div className="space-y-3">
                    {result.logs.map((log, idx) => (
                      <div key={idx} className="flex items-start gap-3 text-sm">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-900 mt-1.5 flex-shrink-0"></div>
                        <div>
                          <span className="font-bold text-blue-950">{log.statusLabel}</span>
                          {log.note && <span className="text-slate-600"> — {log.note}</span>}
                          <div className="text-xs text-slate-400">{log.createdAtFormatted}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA WhatsApp */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                <a
                  href={waAskUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 shadow-md"
                >
                  <i className="fab fa-whatsapp text-xl"></i> Tanya Status via WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tracking;

import { useState } from 'react';
import { Camera, MapPin, Sparkles, Loader2, Image as ImageIcon } from 'lucide-react';

export default function App() {
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ landmark: string; image: string } | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ location: location.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate image');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans selection:bg-rose-200">
      <main className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-rose-100 rounded-2xl mb-6 shadow-sm">
            <MapPin className="w-8 h-8 text-rose-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-neutral-900 mb-4">
            Türkiye Landmarks AI
          </h1>
          <p className="text-lg text-neutral-600 max-w-xl mx-auto leading-relaxed">
            Discover the most iconic historical monuments and natural wonders in Türkiye. 
            Enter a city or place (like <span className="font-medium text-rose-600">Selçuk</span> or <span className="font-medium text-rose-600">Bursa</span>) and AI will identify its famous landmark and generate a stunning photo.
          </p>
        </div>

        {/* Input Section */}
        <div className="max-w-xl mx-auto mb-12">
          <form onSubmit={handleGenerate} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Sparkles className="h-5 w-5 text-neutral-400 group-focus-within:text-rose-500 transition-colors" />
            </div>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Bolu, Bursa, Selçuk..."
              className="block w-full pl-12 pr-32 py-4 bg-white border-2 border-neutral-200 rounded-2xl text-lg shadow-sm focus:border-rose-500 focus:ring-0 transition-all outline-none"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !location.trim()}
              className="absolute right-2 top-2 bottom-2 px-6 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-300 text-white font-medium rounded-xl transition-colors flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>AI...</span>
                </>
              ) : (
                <>
                  <Camera className="w-5 h-5" />
                  <span>Generate</span>
                </>
              )}
            </button>
          </form>
          {error && (
            <p className="mt-4 text-red-500 text-center font-medium bg-red-50 py-2 px-4 rounded-lg">
              {error}
            </p>
          )}
        </div>

        {/* Result Section */}
        <div className="max-w-3xl mx-auto">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-neutral-100 shadow-sm animate-pulse">
              <Loader2 className="w-10 h-10 text-rose-500 animate-spin mb-4" />
              <p className="text-neutral-500 font-medium">Identifying landmark and generating photograph...</p>
            </div>
          )}

          {!loading && result && (
            <div className="bg-white rounded-3xl overflow-hidden border border-neutral-100 shadow-xl transition-all">
              <div className="p-6 md:p-8 border-b border-neutral-100 bg-neutral-50/50">
                <h2 className="text-2xl font-bold text-neutral-900 flex items-center gap-3">
                  <MapPin className="w-6 h-6 text-rose-500" />
                  {result.landmark}
                </h2>
                <p className="text-neutral-500 mt-1 flex items-center gap-2">
                  <span>Located in {location}</span>
                </p>
              </div>
              <div className="relative aspect-[16/9] w-full bg-neutral-100 flex items-center justify-center overflow-hidden">
                <img 
                  src={result.image} 
                  alt={result.landmark} 
                  className="w-full h-full object-cover transition-opacity duration-500 hover:scale-105"
                />
              </div>
            </div>
          )}

          {!loading && !result && !error && (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
              <ImageIcon className="w-16 h-16 mb-4 opacity-20" />
              <p className="font-medium">Your generated landmark will appear here.</p>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}

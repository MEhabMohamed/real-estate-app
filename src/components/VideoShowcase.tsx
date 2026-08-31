import React from 'react';
import type { ExplanatoryVideo } from '../types/realEstateTypes';
import { Play } from 'lucide-react';

interface VideoShowcaseProps {
  videos: ExplanatoryVideo[];
}

export const VideoShowcase: React.FC<VideoShowcaseProps> = ({ videos }) => {
  return (
    <section className="py-24 bg-[#121824] border-b border-white/2">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl text-white font-serif mb-4">Explanatory Videos & Tours</h2>
          <p className="text-sm md:text-base text-slate-400 max-w-[600px] mx-auto">
            Take virtual walks through our properties or learn about our architectural guidelines and structural guarantees.
          </p>
        </div>

        {videos.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {videos.map((video) => (
              <div key={video.id} className="rounded-3xl overflow-hidden border border-white/8 flex flex-col shadow-2xl glass-panel animate-fade-in">
                <div className="relative pb-[56.25%] h-0 overflow-hidden bg-black">
                  <iframe
                    className="absolute top-0 left-0 w-full h-full border-none"
                    src={`https://www.youtube.com/embed/${video.youtubeId}`}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex items-start gap-2.5 mb-3">
                    <Play size={16} className="mt-1 flex-shrink-0 text-[#10b981]" />
                    <h3 className="text-lg font-semibold text-white leading-snug">{video.title}</h3>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed">{video.description}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-10 rounded-2xl max-w-[400px] mx-auto glass-panel">
            <h3 className="text-lg text-white mb-2">No Videos Available</h3>
            <p className="text-sm text-slate-400">There are currently no tour videos posted by the broker.</p>
          </div>
        )}
      </div>
    </section>
  );
};

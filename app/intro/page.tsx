"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { OlogbonLogo } from "../../components/OlogbonLogo";

export default function IntroPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [canStart, setCanStart] = useState(false);
  const [showAudioHint, setShowAudioHint] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise) {
      playPromise.catch(() => {
        setShowAudioHint(true);
      });
    }
  }, []);

  function startVideoWithSound() {
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video.play().then(() => {
      setShowAudioHint(false);
      setCanStart(true);
    });
  }

  function goToDashboard() {
    router.push("/lola");
  }

  return (
    <main className="intro-page">
      <div className="video-backdrop" />
      <header className="intro-header">
        <OlogbonLogo />
        <button className="ghost-button" onClick={goToDashboard}>Pular abertura</button>
      </header>

      <section className="intro-video-shell">
        <div className="intro-copy">
          <p className="eyebrow">Apresentação da Lola</p>
          <h1>A Lola está preparando sua entrada na plataforma.</h1>
        </div>

        <video
          ref={videoRef}
          className="intro-video"
          src="/videos/lola-login1.mp4"
          controls={false}
          autoPlay
          playsInline
          onCanPlay={() => setCanStart(true)}
          onEnded={goToDashboard}
        />

        {showAudioHint ? (
          <button className="sound-overlay" onClick={startVideoWithSound}>
            Tocar apresentação da Lola
          </button>
        ) : null}

        <div className="intro-progress">
          <span className={canStart ? "progress-line active" : "progress-line"} />
          <p>Ao terminar, você será direcionada para o dashboard.</p>
        </div>
      </section>
    </main>
  );
}

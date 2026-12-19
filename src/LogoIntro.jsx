
import { useEffect } from "react";

function LogoIntro({ onComplete }) {

  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 6000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="logo-intro">

      <style>{`
        * {
          box-sizing: border-box;
        }

        .logo-intro {
          width: 100%;
          height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #ffffff;
          overflow: hidden;
        }

        .logo-reveal {
          width: 300px;
          max-width: 75vw;
          animation: logoReveal 6s ease-in-out forwards;
        }

        .logo-reveal img {
          display: block;
          width: 100%;
          height: auto;
          object-fit: contain;
          animation: imageReveal 6s ease-in-out forwards;
        }

        @keyframes logoReveal {
          0% {
            opacity: 0;
            clip-path: inset(100% 0 0 0);
            transform: scale(0.88);
          }

          65% {
            opacity: 1;
            clip-path: inset(0 0 0 0);
            transform: scale(1);
          }

          85% {
            opacity: 1;
            transform: scale(1);
          }

          100% {
            opacity: 0;
            transform: scale(1.04);
          }
        }

        @keyframes imageReveal {
          0%, 100% {
            filter: brightness(1);
          }

          65% {
            filter: brightness(1);
          }
        }
      `}</style>

      <div className="logo-reveal">
        <img
          src=""
          alt="Company Logo"
        />
      </div>

    </div>
  );
}

export default LogoIntro;

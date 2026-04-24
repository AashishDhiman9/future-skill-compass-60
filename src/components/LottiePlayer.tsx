import { DotLottieReact } from "@lottiefiles/dotlottie-react";

interface Props {
  src: string;
  className?: string;
  loop?: boolean;
  autoplay?: boolean;
}

/**
 * Lightweight Lottie player. Loads .lottie/.json from a CDN URL.
 * Used for hero & decorative animations across the app.
 */
const LottiePlayer = ({ src, className, loop = true, autoplay = true }: Props) => {
  return (
    <div className={className}>
      <DotLottieReact src={src} loop={loop} autoplay={autoplay} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

export default LottiePlayer;

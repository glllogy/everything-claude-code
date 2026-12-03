import { MyComposition } from "./Composition";
import { FrostAdComposition } from "./Ad";
import { FrostTrailerComposition } from "./Trailer";
import { FrostLaunchComposition } from "./Launch";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <FrostAdComposition />
      <FrostTrailerComposition />
      <FrostLaunchComposition />
    </>
  );
};

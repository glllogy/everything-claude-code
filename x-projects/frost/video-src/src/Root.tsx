import { MyComposition } from "./Composition";
import { FrostAdComposition } from "./Ad";
import { FrostTrailerComposition } from "./Trailer";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <FrostAdComposition />
      <FrostTrailerComposition />
    </>
  );
};

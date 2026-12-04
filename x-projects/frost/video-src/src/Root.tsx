import { MyComposition } from "./Composition";
import { FrostAdComposition } from "./Ad";
import { FrostTrailerComposition } from "./Trailer";
import { FrostLaunchComposition } from "./Launch";
import { FrostSiteComposition } from "./SiteTrailer";
import { FrostCutComposition } from "./Cut";
import { FrostLiveComposition } from "./Live";
import { FrostCAComposition } from "./CA";
import { PostsComposition } from "./Posts";
import { OneSheetComposition } from "./OneSheet";
import { OneSheetFilmComposition } from "./OneSheetFilm";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <FrostAdComposition />
      <FrostTrailerComposition />
      <FrostLaunchComposition />
      <FrostSiteComposition />
      <FrostCutComposition />
      <FrostLiveComposition />
      <FrostCAComposition />
      <PostsComposition />
      <OneSheetComposition />
      <OneSheetFilmComposition />
    </>
  );
};

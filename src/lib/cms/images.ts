import cafeCroissant from "@/assets/cafe-croissant.jpg.asset.json";
import cafeHero from "@/assets/cafe-hero.jpg.asset.json";
import cafeLatte from "@/assets/cafe-latte.jpg.asset.json";
import cafePourover from "@/assets/cafe-pourover.jpg.asset.json";
import cafeToast from "@/assets/cafe-toast.jpg.asset.json";
import corpHero from "@/assets/corp-hero.jpg.asset.json";
import corpProject from "@/assets/corp-project.jpg.asset.json";
import corpTeam from "@/assets/corp-team.jpg.asset.json";
import schoolClassroom from "@/assets/school-classroom.jpg.asset.json";
import schoolHero from "@/assets/school-hero.jpg.asset.json";
import schoolLibrary from "@/assets/school-library.jpg.asset.json";
import schoolSports from "@/assets/school-sports.jpg.asset.json";

export const IMG = {
  cafeCroissant: "/template-photos/sunday-pastry.webp",
  cafeHero: "/template-photos/nightjar-room.webp",
  cafeLatte: "/template-photos/nightjar-espresso.webp",
  cafePourover: "/template-photos/sunday-counter.webp",
  cafeToast: "/template-photos/sunday-pastry.webp",
  corpHero: "/template-photos/meridian-campus.webp",
  corpProject: "/template-photos/meridian-studio.webp",
  corpTeam: "/template-photos/meridian-studio.webp",
  schoolClassroom: "/template-photos/meridian-studio.webp",
  schoolHero: "/template-photos/laurel-campus.webp",
  schoolLibrary: "/template-photos/laurel-library.webp",
  schoolSports: "/template-photos/meridian-campus.webp",
};

const legacyTemplateImages = new Map([
  [cafeCroissant.url, IMG.cafeCroissant],
  [cafeHero.url, IMG.cafeHero],
  [cafeLatte.url, IMG.cafeLatte],
  [cafePourover.url, IMG.cafePourover],
  [cafeToast.url, IMG.cafeToast],
  [corpHero.url, IMG.corpHero],
  [corpProject.url, IMG.corpProject],
  [corpTeam.url, IMG.corpTeam],
  [schoolClassroom.url, IMG.schoolClassroom],
  [schoolHero.url, IMG.schoolHero],
  [schoolLibrary.url, IMG.schoolLibrary],
  [schoolSports.url, IMG.schoolSports],
]);

export function legacyTemplateImage(pathname: string) {
  return legacyTemplateImages.get(pathname);
}

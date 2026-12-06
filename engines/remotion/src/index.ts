import { registerRoot } from "remotion";
import { waitForFonts } from "./core/fonts";
import { RemotionRoot } from "./Root";

waitForFonts();
registerRoot(RemotionRoot);

import React from "react";
import { Composition } from "remotion";
import { SceneRouter } from "./SceneRouter";
import { ChannelIntro } from "./ChannelIntro";
import { GodsMovieShort } from "./GodsMovieShort";
import { BiodronePigeonsShort } from "./BiodronePigeonsShort";
import { ViralStylesShowcase } from "./ViralStylesShowcase";
import { ArthurBrooksShowcase } from "./ArthurBrooksShowcase";
import { ZaneHoyerShowcase } from "./ZaneHoyerShowcase";
import { ZaneHoyerAtlasShowcase } from "./ZaneHoyerAtlasShowcase";
import { ZaneHoyerRealShowcase } from "./ZaneHoyerRealShowcase";
import { ClipInputProps, DEFAULT_CLIP_PROPS } from "./types";

export const RemotionRoot: React.FC = () => {
  return (
    <>
    <Composition
      id="SceneRouter"
      component={SceneRouter}
      durationInFrames={120}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={DEFAULT_CLIP_PROPS}
      calculateMetadata={async ({ props }) => {
        const meta = props?.meta ?? DEFAULT_CLIP_PROPS.meta;
        const scene = props?.scene ?? DEFAULT_CLIP_PROPS.scene;

        const fps = Number.isFinite(meta.fps) && meta.fps > 0 ? Math.round(meta.fps) : 30;
        const width = Number.isFinite(meta.width) && meta.width > 0 ? Math.round(meta.width) : 1920;
        const height =
          Number.isFinite(meta.height) && meta.height > 0 ? Math.round(meta.height) : 1080;
        const durationSec =
          Number.isFinite(scene.durationSec) && scene.durationSec > 0 ? scene.durationSec : 3;

        return {
          fps,
          width,
          height,
          durationInFrames: Math.max(1, Math.round(durationSec * fps)),
          props: {
            meta: {
              ...DEFAULT_CLIP_PROPS.meta,
              ...meta,
              theme: {
                ...DEFAULT_CLIP_PROPS.meta.theme,
                ...(meta.theme ?? {}),
              },
            },
            scene,
          } satisfies ClipInputProps,
        };
      }}
    />
    <Composition
      id="ChannelIntro"
      component={ChannelIntro}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="GodsMovieShort"
      component={GodsMovieShort}
      durationInFrames={1695}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BiodronePigeonsShort"
      component={BiodronePigeonsShort}
      durationInFrames={1412}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="ViralStylesShowcase"
      component={ViralStylesShowcase}
      durationInFrames={660}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="ArthurBrooksShowcase"
      component={ArthurBrooksShowcase}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="ZaneHoyerShowcase"
      component={ZaneHoyerShowcase}
      durationInFrames={540}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZaneHoyerAtlasShowcase"
      component={ZaneHoyerAtlasShowcase}
      durationInFrames={600}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZaneHoyerRealShowcase"
      component={ZaneHoyerRealShowcase}
      durationInFrames={450}
      fps={30}
      width={1920}
      height={1080}
    />
    </>
  );
};

import { rgb, type Vec3 } from './math';

export type Theme = {
  fog: Vec3;
  water: Vec3;
  foam: Vec3;
  road: Vec3;
  mark: Vec3;
  shadow: Vec3;
  sun: Vec3;
  sunColor: Vec3;
  sky: Vec3;
  ground: Vec3;
};

const theme = (
  fog: string,
  water: string,
  foam: string,
  road: string,
  mark: string,
  shadow: string,
  sun: Vec3,
  sunColor: Vec3,
  sky: Vec3,
  ground: Vec3
): Theme => ({
  fog: rgb(fog),
  water: rgb(water),
  foam: rgb(foam),
  road: rgb(road),
  mark: rgb(mark),
  shadow: rgb(shadow),
  sun,
  sunColor,
  sky,
  ground,
});

export const THEMES: Theme[] = [
  theme('#BFE4F0', '#1B78A8', '#D8F4FA', '#8C939F', '#F7F8F5', '#5D6473', [0.42, 0.82, 0.38], [0.66, 0.62, 0.52], [0.5, 0.56, 0.62], [0.34, 0.33, 0.36]),
  theme('#F7B58A', '#7A4C80', '#FFC79C', '#96828B', '#FFF0DC', '#5C4A5E', [-0.58, 0.62, 0.5], [0.82, 0.55, 0.36], [0.5, 0.44, 0.56], [0.36, 0.28, 0.32]),
  theme('#C9D69A', '#5B8052', '#DDEBAF', '#8B907F', '#F4F6DC', '#5A614F', [0.3, 0.88, 0.32], [0.52, 0.54, 0.4], [0.52, 0.58, 0.46], [0.33, 0.36, 0.28]),
  theme('#26346B', '#142350', '#5E7FC9', '#56608A', '#DCE6FF', '#2C3358', [-0.36, 0.84, 0.4], [0.44, 0.5, 0.74], [0.42, 0.48, 0.76], [0.26, 0.26, 0.42]),
];

import { Scene } from "@babylonjs/core/scene";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { CreatePlane } from "@babylonjs/core/Meshes/Builders/planeBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Mesh } from "@babylonjs/core/Meshes/mesh";

/** Fixed branch planes intersect at the trunk so parallax follows the player. */
export function avenueArt(scene: Scene) {
  const door = new StandardMaterial("gilded teak", scene);
  door.diffuseTexture = new Texture("/static/avenue/lotus-door.png", scene);
  door.specularColor = new Color3(0.22, 0.16, 0.08);
  door.emissiveColor = new Color3(0.09, 0.06, 0.025);
  const canopy = new StandardMaterial("mango leaves", scene);
  const foliage = new Texture("/static/avenue/mango.png", scene);
  foliage.hasAlpha = true;
  canopy.diffuseTexture = foliage;
  canopy.useAlphaFromDiffuseTexture = true;
  canopy.transparencyMode = StandardMaterial.MATERIAL_ALPHATEST;
  canopy.alphaCutOff = 0.46;
  canopy.specularColor = Color3.Black();
  canopy.emissiveColor = new Color3(0.07, 0.1, 0.025);
  canopy.diffuseColor = new Color3(0.79, 0.87, 0.68);
  for (const side of [-1, 1]) {
    const panel = CreatePlane(
      "lotus relief",
      { width: 2.48, height: 3.64 },
      scene,
    );
    panel.material = door;
    panel.position.set(side * 4, 1.84, -1.565);
    panel.freezeWorldMatrix();
  }
  return (x: number, z: number) => {
    const height = 3.8 + Math.sin(z * 2 + x) * 0.36;
    for (let i = 0; i < 6; i++) {
      const angle = i * 2.4 + z;
      const width = 3.2 + Math.sin(angle) * 0.36;
      const branch = CreatePlane(
        "mango branch",
        { size: width, sideOrientation: Mesh.DOUBLESIDE },
        scene,
      );
      branch.material = canopy;
      branch.position.set(
        x + 0.58 * Math.sin(angle),
        height + 0.36 * Math.sin(i * 4),
        z + 0.57 * Math.cos(angle),
      );
      branch.rotation.set(
        0.45 + 0.18 * Math.cos(i),
        angle,
        0.29 * Math.sin(angle),
      );
      branch.isPickable = false;
      branch.freezeWorldMatrix();
    }
  };
}

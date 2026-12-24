# Cube Pets

45 cute cube animals, built entirely from code in [Clay Engine](https://clayengine.com). No model files: they bake themselves in about a minute.

Inspired by [Kenney's Cube Pets](https://kenney.nl/assets/cube-pets) (CC0). Every model here was built from scratch.

![Pets waving and dancing](docs/moves.webp)

- **45 animals** with 22 moves each, from Wave and Dance to Sneeze
- **Shader eyes** that look around, blink and shift with the camera
- **Springy ears and tails**, and an elephant with a bendy trunk

## Bake and run

Needs Clay 0.5.7 or newer. From this folder:

```sh
clay run
```

The first run bakes all 45 pets into `assets/models/` (about 40 MB), then opens the show. To bake one row on its own, use `clay bake models/row1.ts`.

Left and right arrows change the move, and dragging turns the view.

## The pets

![All 45 pets with their triangle counts](docs/pets.jpg)

<details>
<summary>Triangle and vertex counts</summary>

| Pet | Tris | Verts | Pet | Tris | Verts | Pet | Tris | Verts |
|---|--:|--:|---|--:|--:|---|--:|--:|
| Axolotl | 33,200 | 19,654 | Dragon | 31,872 | 19,365 | Ox | 24,080 | 15,070 |
| Beaver | 24,436 | 15,277 | Duck | 23,924 | 14,784 | Panda | 23,060 | 15,186 |
| Bee | 28,834 | 18,521 | Eagle | 30,540 | 18,022 | Parrot | 25,824 | 15,675 |
| Beetle | 25,544 | 16,070 | Elephant | 51,352 | 32,916 | Penguin | 21,286 | 13,454 |
| Boar | 27,970 | 17,983 | Fox | 33,458 | 19,927 | Pig | 24,244 | 15,154 |
| Bunny | 28,070 | 17,071 | Giraffe | 28,488 | 20,521 | Platypus | 21,376 | 13,444 |
| Cat | 28,528 | 17,736 | Goat | 26,356 | 16,130 | Polar bear | 21,244 | 13,534 |
| Caterpillar | 20,500 | 13,789 | Golem | 14,646 | 10,519 | Raccoon | 35,106 | 21,339 |
| Chick | 20,428 | 12,884 | Hamster | 23,874 | 15,140 | Skunk | 29,650 | 18,353 |
| Clownfish | 28,034 | 18,267 | Hyena | 29,250 | 18,901 | Squirrel | 38,528 | 22,580 |
| Cow | 29,834 | 21,051 | Jackalope | 31,002 | 18,759 | Tapir | 23,902 | 15,285 |
| Crab | 27,890 | 17,366 | Koala | 23,066 | 14,559 | Tiger | 29,236 | 19,219 |
| Deer | 31,204 | 22,140 | Lion | 38,156 | 22,066 | Unicorn | 31,920 | 21,542 |
| Dog | 25,331 | 15,930 | Monkey | 27,366 | 16,684 | Yeti | 35,116 | 20,706 |
| Donkey | 24,832 | 17,856 | Mouse | 20,180 | 13,346 | Zebra | 36,086 | 25,824 |

Triangles are what you see at once, with eyes open. Vertices also cover the hidden faces (blink, happy, wince, open mouth), which add about 3,000 to 6,000 triangles per pet.

</details>

## Eyes and textures

![Each pet's eyes and cheek textures](docs/textures.jpg)

- **Eyes** have no texture. One shader paints all of them, from slit pupils to insect facets.
- **Cheeks** are the only texture maps: 64 × 64 px, one for each patch of skin a cheek touches, 64 in total.
- **Everything else** is vertex colour.

The eyes and moves live in code, so a baked `.glb` opened in Blender or another engine has plain eyes and doesn't move.

## Where things are

| | |
|---|---|
| `src/model/species.ts` | Every animal's shape and colours |
| `src/model/painted.ts` | Every animal's eye settings |
| `src/world/eye.frag.glsl` | The eye shader |
| `src/pets/moves.ts` | The 22 moves |
| `src/pets/pet.ts` | The rig: feet, ears, tail, blinks |

## License

[MIT](LICENSE)

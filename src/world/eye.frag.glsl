// Paints one pair of eyes: lid line, white, iris, pupil and sparkle. Lengths are in metres; sizes are half-widths.
uniform vec2 opening;
uniform float shape; // 0 round, 1 almond, 2 cut gem
uniform float tilt;
uniform float heavy; // extra outline along the top
uniform vec3 ink;
uniform float whiteness;
uniform vec3 whiteColor;
uniform vec2 irisSize;
uniform vec3 topColor;
uniform vec3 middleColor;
uniform vec3 bottomColor;
uniform vec3 glowColor;
uniform vec2 pupil;
uniform float pupilShape; // 0 round, 1 upright slit, 2 sideways bar
uniform float pupilRound;
uniform vec3 pupilColor;
uniform float sparkle;
uniform float star;
uniform vec2 gaze;
uniform float dilate;
uniform float facets; // distance between an insect eye's facets, 0 for none
varying vec2 vPoint;
varying vec3 vToEye;
varying float vLit;
varying float vAhead;

float oval(vec2 p, vec2 size) {
    vec2 q = p / size;
    float k = length(q);
    if (k < 0.01) return -min(size.x, size.y);
    return k * (k - 1.0) / length(q / size);
}

// Two arcs that meet in points at either end of x.
float almond(vec2 p, vec2 size) {
    float r = dot(size, size) / (2.0 * size.y);
    float off = r - size.y;
    return max(length(p - vec2(0.0, -off)) - r, length(p - vec2(0.0, off)) - r);
}

float bar(vec2 p, vec2 size, float softness) {
    float r = min(size.x, size.y) * softness;
    vec2 q = abs(p) - size + r;
    return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

// Upright six-sided gem. Also gives the direction its nearest edge faces.
float gem(vec2 p, vec2 size, out vec2 facing) {
    vec2 q = abs(p);
    vec2 slope = normalize(vec2(0.6 * size.y, 0.84 * size.x));
    float side = q.x - 0.84 * size.x;
    float roof = dot(q - vec2(0.0, size.y), slope);
    facing = (side > roof ? vec2(1.0, 0.0) : slope) * vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
    return max(side, roof);
}

float cover(float d) {
    float soft = max(fwidth(d), 0.0002);
    return 1.0 - smoothstep(-soft, soft, d);
}

float glint(vec2 p, vec2 middle, vec2 radius) {
    vec2 q = p - middle;
    q = vec2(0.878 * q.x - 0.479 * q.y, 0.479 * q.x + 0.878 * q.y);
    return cover(oval(q, radius));
}

float twinkle(vec2 p, vec2 middle, vec2 radius) {
    vec2 q = abs(p - middle) / radius + 0.0001;
    return cover((pow(pow(q.x, 0.62) + pow(q.y, 0.62), 1.6129) - 1.0) * min(radius.x, radius.y) * 0.5);
}

void main() {
    // Both eyes share a mesh, so each one's points are offset by its side.
    float side = vPoint.x > 0.0 ? 1.0 : -1.0;
    vec2 p = vec2(vPoint.x - side * 4.0, vPoint.y);
    vec2 lid = vec2(p.x * side, p.y);
    float c = cos(tilt);
    float s = sin(tilt);
    lid = vec2(c * lid.x + s * lid.y, -s * lid.x + c * lid.y);
    float pixel = length(fwidth(p));

    // The iris lies behind a clear dome, so it slides toward whoever is looking.
    vec2 slant = vToEye.xy / max(vToEye.z, 0.45);
    vec2 inner = p - gaze - slant * 0.13 * opening;
    vec2 surface = p - gaze * 0.35 - slant * 0.09 * opening;
    vec2 zone = min(irisSize, opening);
    vec2 facing = vec2(0.0);
    float edge = shape > 1.5 ? gem(p, opening, facing) : shape > 0.5 ? almond(lid, opening) : oval(lid, opening);

    vec3 color;
    if (shape > 1.5) {
        // Bevels catch the light by the way they face, round a bright flat top.
        vec2 ignored;
        float flatTop = gem(p - gaze * 0.6 - slant * 0.05 * opening, opening * 0.6, ignored);
        color = mix(topColor, bottomColor, smoothstep(-0.9, 1.0, dot(facing, vec2(-0.45, 0.89))));
        vec3 face = mix(middleColor, bottomColor, smoothstep(0.5, -0.6, p.y / opening.y));
        face = mix(face, glowColor, 0.85 * smoothstep(1.0, 0.1, length(inner / (opening * 0.5))));
        color = mix(color, face, cover(flatTop));
        color = mix(color, glowColor, 0.55 * cover(abs(flatTop) - 0.002));
        zone = opening * 0.72;
    } else if (facets > 0.0) {
        // Rows of little beads, crowding together where the dome curves away.
        vec2 q = p * (1.0 + 0.22 * dot(p / opening, p / opening));
        vec2 step2 = vec2(1.0, 1.7320508) * facets;
        vec2 even = mod(q + step2 * 0.5, step2) - step2 * 0.5;
        vec2 odd = mod(q, step2) - step2 * 0.5;
        vec2 local = dot(even, even) < dot(odd, odd) ? even : odd;
        vec2 seat = (q - local) / opening;
        float radius = facets * 0.39 * (1.0 - smoothstep(0.86, 1.3, length(seat)));
        vec2 bump = local / max(radius, 0.0001);

        vec3 bead = mix(bottomColor, topColor, smoothstep(-0.75, 0.95, seat.y - gaze.y / opening.y));
        vec3 lit = bead * mix(0.62, 1.12, smoothstep(-0.9, 0.7, bump.y - 0.25 * bump.x));
        lit = mix(lit, glowColor, 0.55 * (1.0 - smoothstep(0.12, 0.42, length(bump - vec2(-0.26, 0.42)))));
        float near = 1.0 - smoothstep(-pixel * 0.7, pixel * 0.7, length(local) - radius);
        // Too small to tell apart: settle on their average, so they never flicker.
        float far = smoothstep(0.28, 0.6, pixel / facets);
        color = mix(middleColor, mix(lit, bead, far), mix(near, 0.6, far));
        color = mix(color, color * vec3(0.5, 0.36, 0.52), 0.6 * smoothstep(0.1, 1.0, p.y / opening.y));
    } else {
        vec2 disc = inner / irisSize;
        float r = length(disc);
        float height = clamp(disc.y * 0.5 + 0.5, 0.0, 1.0);
        color = mix(bottomColor, middleColor, smoothstep(0.08, 0.5, height));
        color = mix(color, topColor, smoothstep(0.46, 0.95, height));

        // Brush strokes fanning out from the pupil, dropped when too small to see.
        float angle = atan(disc.y, disc.x);
        float strokes = 0.5 + 0.5 * sin(angle * 17.0 + 1.6 * sin(angle * 5.0 + side));
        float fan = smoothstep(0.25, 0.55, r) * (1.0 - smoothstep(0.62, 0.95, r)) * (1.0 - smoothstep(0.02, 0.05, pixel / opening.x));
        color = mix(color, color * color * 0.9 + color * 0.1, strokes * fan * 0.35);

        // Light that crossed the eye pools low on the far side.
        float pool = smoothstep(0.42, 0.72, r) * (1.0 - smoothstep(0.8, 1.0, r)) * smoothstep(0.05, 0.75, -disc.y);
        color = mix(color, glowColor, pool * 0.85);
        color = mix(color, topColor * 0.55, smoothstep(0.78, 1.12, r) * 0.6);

        vec2 size = pupil * (pupilShape > 0.5 && pupilShape < 1.5 ? vec2(dilate, 0.6 + 0.4 * dilate) : vec2(0.35 + 0.65 * dilate));
        float soft = pupilRound * size.x;
        float hole = pupilShape > 1.5 ? bar(inner, size, pupilRound) : pupilShape > 0.5 ? almond(inner.yx, size.yx - soft) - soft : oval(inner, size);
        color *= 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.2 * zone.y, hole));
        vec3 well = mix(pupilColor * 2.4, pupilColor, smoothstep(-0.9, 0.2, inner.y / size.y));
        color = mix(color, well, cover(hole));

        // Soft shade under the upper lid.
        float under = smoothstep(-0.6 * opening.y, 0.0, edge) * smoothstep(-0.1, 0.65, lid.y / opening.y);
        color = mix(color, color * vec3(0.5, 0.36, 0.52), under * 0.75);
        if (whiteness > 0.5) {
            vec3 ball = whiteColor * mix(vec3(0.74, 0.68, 0.84), vec3(1.0), smoothstep(-0.75, 0.25, vLit));
            ball = mix(ball, ball * vec3(0.78, 0.7, 0.86), under * 0.8);
            color = mix(ball, color, cover(oval(inner, irisSize)));
        }
    }

    // Painted sparkle. It rides on the surface, so it drifts against the iris.
    vec2 high = vec2(0.28, 0.41) * zone;
    float shine = star > 0.5
        ? max(twinkle(surface, high, vec2(0.36, 0.42) * zone), glint(surface, high, vec2(0.12, 0.13) * zone))
        : glint(surface, high, vec2(0.195, 0.26) * zone);
    shine = max(shine, 0.8 * glint(surface, vec2(-0.3, -0.36) * zone, vec2(0.085, 0.1) * zone));
    color = mix(color, vec3(1.0, 0.985, 0.95), shine * sparkle);

    // The back of a whole eyeball stays plain.
    float inside = cover(edge + heavy * smoothstep(-0.3, 0.9, lid.y / opening.y)) * step(0.0, vAhead);
    color = mix(ink, color, inside);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
}

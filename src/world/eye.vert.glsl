varying vec2 vPoint;
varying vec3 vToEye;
varying float vLit;
varying float vAhead;

void main() {
    vPoint = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    // Direction to the camera, measured along the face: right, up, out.
    vec3 toEye = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(-mvPosition.xyz);
    mat3 axes = mat3(modelViewMatrix);
    vToEye = vec3(dot(toEye, normalize(axes[0])), dot(toEye, normalize(axes[1])), dot(toEye, normalize(axes[2])));
    // Eyeballs take a little shade on their undersides.
    vLit = normalize(mat3(modelMatrix) * normal).y;
    vAhead = normal.z;
    gl_Position = projectionMatrix * mvPosition;
}

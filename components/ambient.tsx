"use client";
import { useEffect, useRef } from "react";
// Render only on pointer movement. The wallpaper remains usable without WebGL.
export default function Ambient() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let disposed = false,
      cleanup = () => {};
    import("three").then((T) => {
      if (disposed) return;
      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new T.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: "low-power",
        });
      } catch {
        return;
      }
      const scene = new T.Scene(),
        cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
        geo = new T.PlaneGeometry(2, 2);
      const material = new T.ShaderMaterial({
        transparent: true,
        uniforms: { cursor: { value: new T.Vector2(0.6, 0.45) } },
        vertexShader:
          "varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader:
          "varying vec2 v;uniform vec2 cursor;void main(){float halo=exp(-6.*distance(v,cursor));gl_FragColor=vec4(.78,.89,1.,halo*.16);}",
      });
      scene.add(new T.Mesh(geo, material));
      let frame = 0;
      function draw() {
        frame = 0;
        renderer.render(scene, cam);
      }
      function resize() {
        renderer.setSize(
          Math.ceil(innerWidth / 3),
          Math.ceil(innerHeight / 3),
          false,
        );
        draw();
      }
      function move(e: PointerEvent) {
        material.uniforms.cursor.value.set(
          e.clientX / innerWidth,
          1 - e.clientY / innerHeight,
        );
        if (!frame) frame = requestAnimationFrame(draw);
      }
      resize();
      window.addEventListener("resize", resize);
      window.addEventListener("pointermove", move, { passive: true });
      cleanup = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", move);
        geo.dispose();
        material.dispose();
        renderer.dispose();
      };
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);
  return <canvas className="ambient" ref={ref} aria-hidden="true" />;
}

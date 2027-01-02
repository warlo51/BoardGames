// Monte le film muet d'un coup critique à partir des deux plans calculés par Wan sur le PC.
// node outils/horde/duel/monter.mjs <ffmpeg> <frappe.mp4> <pose.mp4> <sortie.mp4> [image d'attente.jpg]
// Resserre le moment du choc et secoue l'image à l'impact. Aucun son.
import { execFileSync } from 'node:child_process';
const [,, ffmpeg, frappe, pose, sortie, affiche] = process.argv, FPS = 16;
// Images gardées, comptées sur les deux plans bout à bout (49 + 64). La pelle touche à l'image 31.
const garde = []; for (let i = 0; i < 113; i++) if (i < 34 || (i < 55 ? (i - 33) % 3 === 0 : i < 66 ? i % 2 === 0 : true)) garde.push(i);
const choc = garde.indexOf(31) / FPS, secousse = (a, p) => `${a}*if(gte(t,${choc}),exp(-(t-${choc})*7)*cos((t-${choc})*${p}),0)`;
const vf = `[0:v]trim=end_frame=49,setpts=PTS-STARTPTS[a];[1:v]trim=start_frame=1,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1,select='${garde.map((i) => `eq(n,${i})`).join('+')}',setpts=N/${FPS}/TB,scale=1322:748:flags=lanczos,crop=1280:720:x='21+${secousse(18, 61)}':y='14+${secousse(12, 83)}'[v]`;
execFileSync(ffmpeg, ['-v', 'error', '-y', '-i', frappe, '-i', pose, '-filter_complex', vf, '-map', '[v]', '-an', '-r', String(FPS), '-c:v', 'libx264', '-preset', 'medium', '-crf', process.env.CRF || '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', sortie], { stdio: 'inherit' });
if (affiche) execFileSync(ffmpeg, ['-v', 'error', '-y', '-i', sortie, '-frames:v', '1', '-q:v', '5', affiche], { stdio: 'inherit' });
console.log(JSON.stringify({ images: garde.length, secondes: garde.length / FPS, choc }));

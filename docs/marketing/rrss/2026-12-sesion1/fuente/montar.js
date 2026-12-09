// Junta el vídeo de la app con el cierre del logo y añade voz (con retraso) y música por debajo
const { execFileSync } = require('child_process'), fs = require('fs');
module.exports = function montar(nombre, voz, musica, retraso) {
  const dir = '/home/claude/rrss/salida'; fs.mkdirSync(dir, { recursive: true });
  const lista = dir + '/' + nombre + '.txt';
  fs.writeFileSync(lista, "file '/home/claude/rrss/clips/" + nombre + ".mp4'\nfile '/home/claude/rrss/cierre.mp4'\n");
  const solo = dir + '/' + nombre + '-video.mp4';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', solo]);
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', solo]).toString());
  const ms = Math.round(retraso * 1000), tmp = dir + '/' + nombre + '.tmp.mp4';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', solo, '-i', voz, '-i', musica, '-filter_complex',
    `[1:a]adelay=${ms}|${ms},volume=1.15,apad,asplit[v][v2];[2:a]volume=0.32,afade=t=out:st=${(dur - 1.6).toFixed(2)}:d=1.6[m];[m][v]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[md];[md][v2]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', dur.toFixed(3), '-movflags', '+faststart', tmp]);
  fs.renameSync(tmp, dir + '/' + nombre + '.mp4'); fs.unlinkSync(solo);
  return dir + '/' + nombre + '.mp4';
};

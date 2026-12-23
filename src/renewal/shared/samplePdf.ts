/** 바이트 배열을 이어 붙이며 PDF 의 자리 표(xref)에 쓸 위치를 셉니다. */
function pdfFromJpeg(jpeg: Uint8Array, w: number, h: number) {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let size = 0;
  const put = (part: string | Uint8Array) => {
    const bytes = typeof part === 'string' ? enc.encode(part) : part;
    parts.push(bytes);
    size += bytes.length;
  };
  const obj = (n: number, head: string, body?: Uint8Array | string) => {
    offsets[n] = size;
    put(`${n} 0 obj\n${head}\n`);
    if (body) {
      put('stream\n');
      put(body);
      put('\nendstream\n');
    }
    put('endobj\n');
  };
  // A4 세로(595 x 842pt) 한 장에 그림을 꽉 채웁니다.
  const paint = 'q 595 0 0 842 0 0 cm /Im0 Do Q';
  put('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 5 0 R /Resources << /XObject << /Im0 4 0 R >> >> >>'); // prettier-ignore
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg); // prettier-ignore
  obj(5, `<< /Length ${paint.length} >>`, paint);
  const xref = size;
  put('xref\n0 6\n0000000000 65535 f \n');
  for (let n = 1; n <= 5; n++) put(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`);
  put(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

export function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** 화면의 확인서를 캔버스에 그려 PDF 한 장으로 내려받습니다(라이브러리 없이). */
export async function downloadCertificate(title: string, lines: string[], foot: string) {
  const w = 1190;
  const h = 1684;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const x = canvas.getContext('2d');
  if (!x) return;
  const family = '"Wanted Sans Variable", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, w, h);
  x.fillStyle = '#15171c';
  x.font = `600 72px ${family}`;
  x.fillText(title, 120, 260);
  x.font = `500 38px ${family}`;
  lines.forEach((line, i) => x.fillText(line, 120, 420 + i * 76, w - 240));
  x.fillStyle = '#646872';
  x.font = `500 28px ${family}`;
  x.fillText(foot, 120, h - 140);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92));
  if (!blob) return;
  save(pdfFromJpeg(new Uint8Array(await blob.arrayBuffer()), w, h), `${title}-예시.pdf`);
}

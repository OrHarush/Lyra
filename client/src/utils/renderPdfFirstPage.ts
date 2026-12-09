// pdf.js is large, so it is only fetched the first time a PDF is previewed on a browser that needs it.
export const renderPdfFirstPage = async (blob: Blob, canvas: HTMLCanvasElement) => {
  const [pdfjs, { default: workerUrl }] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  const loadingTask = pdfjs.getDocument({ data: await blob.arrayBuffer() });
  const document = await loadingTask.promise;

  try {
    const page = await document.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });
    const targetWidth = (canvas.parentElement?.clientWidth || 360) * window.devicePixelRatio;
    const viewport = page.getViewport({ scale: targetWidth / baseViewport.width });

    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    await page.render({ canvas, viewport }).promise;
  } finally {
    await loadingTask.destroy();
  }
};

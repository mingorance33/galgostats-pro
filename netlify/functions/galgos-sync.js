exports.handler = async function () {
  try {
    const response = await fetch(
      "https://www.fedegalgos.com/wp-json/wp/v2/posts?per_page=12",
      {
        headers: {
          "User-Agent": "GalgoStatsPro-Netlify/1.0"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} al consultar fedegalgos.com`);
    }

    const posts = await response.json();

    const datos = posts.map((post) => {
      const textoLimpio = post.content.rendered
        .replace(/<[^>]*>?/gm, " ")
        .replace(/&#8211;|&#8212;|&ndash;|&mdash;/g, "-")
        .replace(/&nbsp;/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      const tiemposDetectados = [
        ...new Set(textoLimpio.match(/\b[0-5]:[0-5][0-9]\b/g) || [])
      ];

      return {
        fecha: post.date.split("T")[0],
        titulo: post.title.rendered
          .replace(/&#8211;|&#8212;|&ndash;|&mdash;/g, "-")
          .replace(/<[^>]*>?/gm, "")
          .trim(),
        enlace: post.link,
        tiemposDetectados,
        resumen: textoLimpio.slice(0, 240) + "..."
      };
    });

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify({
        status: "ok",
        actualizado: new Date().toISOString(),
        datos
      })
    };
  } catch (error) {
    return {
      statusCode: 502,
      headers: {
        "Content-Type": "application/json; charset=utf-8"
      },
      body: JSON.stringify({
        status: "error",
        mensaje: error.message
      })
    };
  }
};

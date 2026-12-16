export default async (req) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ status: "OK", message: "Gunakan POST untuk memanggil Gemini." }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const body = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: { message: "GEMINI_API_KEY belum diatur di Netlify." } }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const daftarModel = [
      "gemini-2.5-flash",
      "gemini-2.5-flash-lite",
      "gemini-3.5-flash-lite"
    ];

    let lastStatus = 500;
    let lastData = null;

    for (const model of daftarModel) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();
      lastStatus = response.status;
      lastData = data;

      if (response.ok) {
        return new Response(JSON.stringify(data), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (response.status === 503 || response.status === 429) {
        continue;
      }

      break;
    }

    return new Response(JSON.stringify(lastData), {
      status: lastStatus,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: { message: err.message } }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};

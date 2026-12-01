const COINS = ["BTC", "ETH", "SOL"];

export default {
  async fetch(request) {
    const headers = {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store"
    };

    if (request.method !== "GET") {
      return new Response(
        JSON.stringify({ error: "Method not allowed" }),
        { status: 405, headers }
      );
    }

    try {
      const results = await Promise.all(
        COINS.map(async (coin) => {
          const url = `https://api.coinbase.com/v2/prices/${coin}-USD/spot`;

          const response = await fetch(url, {
            headers: { "Accept": "application/json" }
          });

          if (!response.ok) {
            throw new Error(`${coin} API error: ${response.status}`);
          }

          const json = await response.json();
          const price = Number(json.data.amount);

          if (!Number.isFinite(price)) {
            throw new Error(`${coin} price invalid`);
          }

          return [coin, Math.round(price)];
        })
      );

      const data = Object.fromEntries(results);

      return new Response(
        JSON.stringify({
          success: true,
          currency: "USD",
          prices: data,
          updated_at: new Date().toISOString()
        }),
        { status: 200, headers }
      );

    } catch (error) {
      return new Response(
        JSON.stringify({
          success: false,
          error: error.message
        }),
        { status: 502, headers }
      );
    }
  }
};

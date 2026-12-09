
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("YOUTUBE_API_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!apiKey || !supabaseUrl || !serviceKey) {
      throw new Error("Missing server configuration");
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    const channels = [
      { person: "Pond", channelId: Deno.env.get("POND_YOUTUBE_CHANNEL_ID") },
      { person: "Phuwin", channelId: Deno.env.get("PHUWIN_YOUTUBE_CHANNEL_ID") },
    ].filter((item) => item.channelId);

    const results = [];

    for (const channel of channels) {
      const endpoint = new URL("https://www.googleapis.com/youtube/v3/search");
      endpoint.search = new URLSearchParams({
        key: apiKey,
        channelId: channel.channelId!,
        part: "snippet",
        order: "date",
        maxResults: "10",
        type: "video",
      }).toString();

      const response = await fetch(endpoint);
      if (!response.ok) throw new Error("YouTube API request failed");

      const data = await response.json();

      for (const item of data.items ?? []) {
        const videoId = item.id?.videoId;
        if (!videoId) continue;

        const { error } = await supabase.from("posts").upsert({
          external_id: `youtube:${videoId}`,
          person: channel.person,
          platform: "YouTube",
          title: item.snippet.title,
          body: item.snippet.description,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          media_url: item.snippet.thumbnails?.high?.url ?? null,
          kind: "video",
          published_at: item.snippet.publishedAt,
          source: "YouTube Data API",
        }, { onConflict: "external_id" });

        if (error) throw error;
        results.push(videoId);
      }
    }

    return new Response(JSON.stringify({
      success: true,
      collected: results.length,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

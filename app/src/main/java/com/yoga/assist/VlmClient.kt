package com.yoga.assist

import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject

object VlmClient {
	private val client = OkHttpClient()
	private const val SERVER_URL = "https://your-server.example.com/qwen-guidance"

	fun getGuidance(asana: Asana): String? {
		val payload = JSONObject().apply {
			put("asanaId", asana.id)
			put("asanaName", asana.name)
			put("prompt", asana.prompt)
		}.toString()

		val req = Request.Builder()
			.url(SERVER_URL)
			.post(payload.toRequestBody("application/json".toMediaType()))
			.build()

		client.newCall(req).execute().use { resp ->
			if (!resp.isSuccessful) return null
			val body = resp.body?.string() ?: return null
			val json = JSONObject(body)
			return json.optString("guidance", null)
		}
	}
}

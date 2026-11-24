package com.yoga.assist

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.nio.charset.Charset

data class Asana(
	val id: String,
	val name: String,
	val description: String,
	val prompt: String,
	val sampleVideoAsset: String,
	val referenceKeypoints: Map<String, Pair<Float, Float>>
)

object AsanaRepository {
	private var asanas: List<Asana> = emptyList()

	fun load(context: Context) {
		if (asanas.isNotEmpty()) return
		val jsonStr = context.assets.open("asanas/asanas.json").use { it.readBytes() }
			.toString(Charset.forName("UTF-8"))
		val arr = JSONArray(jsonStr)
		val list = mutableListOf<Asana>()
		for (i in 0 until arr.length()) {
			val o: JSONObject = arr.getJSONObject(i)
			val ref = mutableMapOf<String, Pair<Float, Float>>()
			val refObj = o.optJSONObject("referenceKeypoints") ?: JSONObject()
			for (key in refObj.keys()) {
				val xy = refObj.getJSONArray(key)
				ref[key] = Pair(xy.getDouble(0).toFloat(), xy.getDouble(1).toFloat())
			}
			list.add(
				Asana(
					id = o.getString("id"),
					name = o.getString("name"),
					description = o.optString("description"),
					prompt = o.optString("prompt"),
					sampleVideoAsset = o.optString("sampleVideoAsset"),
					referenceKeypoints = ref
				)
			)
		}
		asanas = list
	}

	fun getAsanaNames(): List<String> = asanas.map { it.name }
	fun getAsanaByName(name: String): Asana? = asanas.find { it.name == name }
}

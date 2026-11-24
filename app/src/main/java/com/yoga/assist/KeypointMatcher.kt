package com.yoga.assist

object KeypointMatcher {
	data class MatchResult(
		val perKeypointOk: Map<String, Boolean>,
		val overallScore: Float
	)

	fun match(current: Map<String, Pair<Float, Float>>, reference: Map<String, Pair<Float, Float>>): MatchResult {
		val keys = reference.keys
		var okCount = 0
		val per = mutableMapOf<String, Boolean>()
		for (k in keys) {
			val ref = reference[k] ?: continue
			val cur = current[k] ?: continue
			val dx = cur.first - ref.first
			val dy = cur.second - ref.second
			val dist = kotlin.math.sqrt(dx*dx + dy*dy)
			val isOk = dist < 0.08f
			if (isOk) okCount++
			per[k] = isOk
		}
		val score = if (keys.isEmpty()) 0f else okCount.toFloat() / keys.size
		return MatchResult(per, score)
	}
}

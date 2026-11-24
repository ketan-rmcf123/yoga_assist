package com.yoga.assist.ui

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.util.AttributeSet
import android.view.View

class PoseOverlayView @JvmOverloads constructor(
	context: Context, attrs: AttributeSet? = null
) : View(context, attrs) {
	private val keypointPaint = Paint().apply {
		color = Color.GREEN
		style = Paint.Style.FILL
		strokeWidth = 8f
		isAntiAlias = true
	}

	@Volatile private var keypoints: List<Pair<Float, Float>> = emptyList()

	fun updateKeypoints(points: List<Pair<Float, Float>>) {
		keypoints = points
		postInvalidateOnAnimation()
	}

	override fun onDraw(canvas: Canvas) {
		super.onDraw(canvas)
		for ((x, y) in keypoints) {
			canvas.drawCircle(x, y, 6f, keypointPaint)
		}
	}
}

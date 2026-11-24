package com.yoga.assist

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.util.Size
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageProxy
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.fragment.app.Fragment
import java.util.concurrent.Executors

class TrackFragment : Fragment() {
	private lateinit var previewView: PreviewView
	private val cameraExecutor = Executors.newSingleThreadExecutor()

	override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View? {
		return inflater.inflate(R.layout.fragment_track, container, false)
	}

	override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
		super.onViewCreated(view, savedInstanceState)
		previewView = view.findViewById(R.id.previewView)
		if (ContextCompat.checkSelfPermission(requireContext(), Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
			startCamera()
		} else {
			ActivityCompat.requestPermissions(requireActivity(), arrayOf(Manifest.permission.CAMERA), 10)
		}
	}

	private fun startCamera() {
		val cameraProviderFuture = ProcessCameraProvider.getInstance(requireContext())
		cameraProviderFuture.addListener({
			val cameraProvider = cameraProviderFuture.get()
			val preview = androidx.camera.core.Preview.Builder().build().also { it.setSurfaceProvider(previewView.surfaceProvider) }
			val imageAnalyzer = ImageAnalysis.Builder()
				.setTargetResolution(Size(640, 480))
				.setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
				.build()
				.also { it.setAnalyzer(cameraExecutor) { image: ImageProxy ->
					// TODO: Add MediaPipe pose detection and overlay updates
					image.close()
				}}
			val cameraSelector = CameraSelector.DEFAULT_FRONT_CAMERA
			cameraProvider.unbindAll()
			cameraProvider.bindToLifecycle(this, cameraSelector, preview, imageAnalyzer)
		}, ContextCompat.getMainExecutor(requireContext()))
	}
}

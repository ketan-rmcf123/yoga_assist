package com.yoga.assist

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ArrayAdapter
import android.widget.Spinner
import android.widget.TextView
import androidx.fragment.app.Fragment

class GuideFragment : Fragment() {
	override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View? {
		return inflater.inflate(R.layout.fragment_guide, container, false)
	}

	override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
		super.onViewCreated(view, savedInstanceState)
		val spinner = view.findViewById<Spinner>(R.id.spinner_asana)
		val txt = view.findViewById<TextView>(R.id.txt_guidance)
		val asanas = AsanaRepository.getAsanaNames()
		spinner.adapter = ArrayAdapter(requireContext(), android.R.layout.simple_spinner_dropdown_item, asanas)
		txt.text = "Select an asana to get guidance."
	}
}

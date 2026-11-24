package com.yoga.assist

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.fragment.app.Fragment
import com.google.android.material.bottomnavigation.BottomNavigationView

class MainActivity : AppCompatActivity() {
	override fun onCreate(savedInstanceState: Bundle?) {
		super.onCreate(savedInstanceState)
		setContentView(R.layout.activity_main)

		val bottom = findViewById<BottomNavigationView>(R.id.bottom_nav)
		bottom.setOnItemSelectedListener { item ->
			val fragment: Fragment = when (item.itemId) {
				R.id.menu_login -> LoginFragment()
				R.id.menu_track -> TrackFragment()
				R.id.menu_guide -> GuideFragment()
				else -> LoginFragment()
			}
			supportFragmentManager.beginTransaction()
				.replace(R.id.nav_host_fragment, fragment)
				.commit()
			true
		}
		bottom.selectedItemId = R.id.menu_login
	}
}

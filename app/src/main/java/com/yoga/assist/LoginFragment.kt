package com.yoga.assist

import android.content.Intent
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import androidx.fragment.app.Fragment
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInAccount
import com.google.android.gms.auth.api.signin.GoogleSignInClient
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.api.ApiException
import com.google.android.material.snackbar.Snackbar

class LoginFragment : Fragment() {
	private lateinit var googleClient: GoogleSignInClient

	override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View? {
		return inflater.inflate(R.layout.fragment_login, container, false)
	}

	override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
		super.onViewCreated(view, savedInstanceState)
		val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
			.requestEmail()
			.build()
		googleClient = GoogleSignIn.getClient(requireActivity(), gso)
		view.findViewById<Button>(R.id.btn_google_sign_in).setOnClickListener {
			startActivityForResult(googleClient.signInIntent, 9001)
		}
	}

	@Deprecated("onActivityResult is fine for simple demo; migrate later")
	override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
		super.onActivityResult(requestCode, resultCode, data)
		if (requestCode == 9001) {
			val task = GoogleSignIn.getSignedInAccountFromIntent(data)
			try {
				val account: GoogleSignInAccount = task.getResult(ApiException::class.java)
				Snackbar.make(requireView(), "Signed in as ${account.email}", Snackbar.LENGTH_LONG).show()
			} catch (e: ApiException) {
				Snackbar.make(requireView(), "Google sign-in failed", Snackbar.LENGTH_LONG).show()
			}
		}
	}
}

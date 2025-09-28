document.addEventListener("DOMContentLoaded", function() {

    // Inisialisasi: Cek status autentikasi pengguna saat DOM selesai dimuat
    auth.onAuthStateChanged(user => {
        if (user) {
            // Jika pengguna terautentikasi:
            // - Tampilkan UI khusus pengguna yang login
            // - Sembunyikan tombol login dan tampilkan tombol logout serta detail pengguna
            console.log("user logged in");
            console.log(user);
            setupUI(user);
            var uid = user.uid;
            console.log(uid);

            document.querySelector('#login-link').style.display = 'none';
            document.querySelector('#logout-link').style.display = 'block';
            document.querySelector('#user-details').style.display = 'block';

        } else {
            // Jika tidak ada pengguna yang login:
            // - Sembunyikan semua elemen pengguna
            // - Tampilkan modal login secara otomatis
            console.log("user logged out");

            document.querySelector('#login-link').style.display = 'none';
            document.querySelector('#logout-link').style.display = 'none';
            document.querySelector('#user-details').style.display = 'none';

            $('#login-modal').modal({
                backdrop: 'static',
                keyboard: false
            }).modal('show');
        }
    });

    // Event Handler: Proses login saat form dikirim
    const loginForm = document.querySelector('#login-form');
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = loginForm['input-email'].value;
        const password = loginForm['input-password'].value;

        // Autentikasi pengguna menggunakan Firebase Auth
        auth.signInWithEmailAndPassword(email, password).then((cred) => {
            // Jika berhasil, tutup modal dan reset form
            $('#login-modal').modal("hide");
            loginForm.reset();
        }).catch((error) => {
            // Jika gagal, tampilkan error di konsol
            console.error("Login failed:", error);
        });
    });

    // Event Handler: Proses logout saat tombol logout diklik
    const logout = document.querySelector('#logout');
    logout.addEventListener('click', (e) => {
        e.preventDefault();
        // Logout pengguna dari sesi aktif
        auth.signOut();
    });
});

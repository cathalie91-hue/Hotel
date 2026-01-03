 // Script pour le menu mobile (inchangé)
        const navbar = document.querySelector(".navbar");
        const menuBtn = document.querySelector(".navbar .menu-btn");
        const links = document.querySelector(".navbar .links");
        const closeBtn = document.querySelector(".navbar .links .close-btn");
        const loginBtn = document.querySelector(".navbar .login-btn");

        // Show mobile menu
        menuBtn.addEventListener("click", () => {
            links.classList.add("show-menu");
        });

        // Hide mobile menu
        closeBtn.addEventListener("click", () => {
            links.classList.remove("show-menu");
        });

        // Fermer le menu quand on clique sur un lien (pour mobile)
        document.querySelectorAll(".navbar .links a").forEach(link => {
            link.addEventListener("click", () => {
                links.classList.remove("show-menu");
            });
        });

        // ============================================
        // CORRECTIONS AJOUTÉES CI-DESSOUS
        // ============================================

        // 1. GESTION DU BOUTON LOGIN EN HAUT
        loginBtn.addEventListener("click", () => {
            // Afficher l'overlay flou
            document.querySelector('.blur-bg-overlay').style.display = 'block';
            // Afficher le formulaire
            document.querySelector('.form-all').style.display = 'flex';
            // S'assurer que c'est le formulaire LOGIN qui est visible
            document.querySelector('.form-box.login').style.display = 'flex';
            document.querySelector('.form-box.signup').style.display = 'none';
        });

        // 2. GESTION DE LA CROIX POUR FERMER
        const closeFormBtn = document.querySelector('.form-popup .close-btn');
        const blurOverlay = document.querySelector('.blur-bg-overlay');
        
        // Fermer avec la croix
        closeFormBtn.addEventListener('click', () => {
            document.querySelector('.form-all').style.display = 'none';
            blurOverlay.style.display = 'none';
        });

        // Fermer en cliquant sur l'overlay
        blurOverlay.addEventListener('click', () => {
            document.querySelector('.form-all').style.display = 'none';
            blurOverlay.style.display = 'none';
        });

        // 3. TOGGLE ENTRE LOGIN ET SIGNUP (existant - gardé)
        const signupLink = document.getElementById('signup-link');
        const loginLink = document.getElementById('login-link');
        
        if (signupLink) {
            signupLink.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelector('.form-box.login').style.display = 'none';
                document.querySelector('.form-box.signup').style.display = 'flex';
            });
        }
        
        if (loginLink) {
            loginLink.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelector('.form-box.signup').style.display = 'none';
                document.querySelector('.form-box.login').style.display = 'flex';
            });
        }

        // Empêcher la fermeture quand on clique dans le formulaire
        document.querySelector('.form-popup').addEventListener('click', (e) => {
            e.stopPropagation();
        });
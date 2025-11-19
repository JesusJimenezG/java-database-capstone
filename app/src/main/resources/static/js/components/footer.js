function renderFooter() {
    const footer = document.getElementById("footer");
    if (!footer) return;

    footer.innerHTML = `
        <footer class="footer" style="background-color: #333; color: white; padding: 40px 20px; margin-top: auto;">
            <div class="footer-content" style="display: flex; flex-wrap: wrap; justify-content: space-around; max-width: 1200px; margin: 0 auto;">
                <div class="footer-logo" style="flex: 1; min-width: 200px; margin-bottom: 20px;">
                    <h3>Clinic System</h3>
                    <p>© Copyright 2024</p>
                </div>
                
                <div class="footer-column" style="flex: 1; min-width: 150px; margin-bottom: 20px;">
                    <h4 style="margin-bottom: 15px; border-bottom: 2px solid #555; padding-bottom: 5px; display: inline-block;">Company</h4>
                    <ul style="list-style: none;">
                        <li><a href="#" style="color: #ccc; text-decoration: none; line-height: 2;">About</a></li>
                        <li><a href="#" style="color: #ccc; text-decoration: none; line-height: 2;">Careers</a></li>
                        <li><a href="#" style="color: #ccc; text-decoration: none; line-height: 2;">Press</a></li>
                    </ul>
                </div>

                <div class="footer-column" style="flex: 1; min-width: 150px; margin-bottom: 20px;">
                    <h4 style="margin-bottom: 15px; border-bottom: 2px solid #555; padding-bottom: 5px; display: inline-block;">Support</h4>
                    <ul style="list-style: none;">
                        <li><a href="#" style="color: #ccc; text-decoration: none; line-height: 2;">Account</a></li>
                        <li><a href="#" style="color: #ccc; text-decoration: none; line-height: 2;">Help Center</a></li>
                        <li><a href="#" style="color: #ccc; text-decoration: none; line-height: 2;">Contact</a></li>
                    </ul>
                </div>

                <div class="footer-column" style="flex: 1; min-width: 150px; margin-bottom: 20px;">
                    <h4 style="margin-bottom: 15px; border-bottom: 2px solid #555; padding-bottom: 5px; display: inline-block;">Legals</h4>
                    <ul style="list-style: none;">
                        <li><a href="#" style="color: #ccc; text-decoration: none; line-height: 2;">Terms</a></li>
                        <li><a href="#" style="color: #ccc; text-decoration: none; line-height: 2;">Privacy Policy</a></li>
                        <li><a href="#" style="color: #ccc; text-decoration: none; line-height: 2;">Licensing</a></li>
                    </ul>
                </div>
            </div>
        </footer>
    `;
}

// Call immediately
renderFooter();

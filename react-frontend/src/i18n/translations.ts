const translations = {
  en: {
    // Navbar
    'nav.signedInAs': 'Signed in as {name}',
    'nav.logout': 'Logout',
    'nav.notSignedIn': 'Not signed in',

    // Tabs
    'tabs.register': 'Register',
    'tabs.login': 'Login',
    'tabs.products': 'Products',

    // Register
    'register.title': 'Create account',
    'register.subtitle': 'Sign up to get started',
    'register.fullName': 'Full name',
    'register.fullNamePlaceholder': 'John Doe',
    'register.email': 'Email address',
    'register.emailPlaceholder': 'you@example.com',
    'register.password': 'Password',
    'register.passwordPlaceholder': 'Min. 8 characters',
    'register.confirmPassword': 'Confirm password',
    'register.confirmPasswordPlaceholder': 'Repeat your password',
    'register.submit': 'Create account',
    'register.submitting': 'Creating account…',
    'register.resendVerification': 'Resend verification email',
    'register.or': 'or',

    // Login
    'login.title': 'Welcome back',
    'login.subtitle': 'Sign in to your account',
    'login.email': 'Email address',
    'login.password': 'Password',
    'login.passwordPlaceholder': 'Your password',
    'login.submit': 'Sign in',
    'login.submitting': 'Signing in…',
    'login.resendVerification': 'Resend verification email',

    // Products — guest
    'products.guestTitle': 'Products',
    'products.guestSubtitle': 'Sign in to manage your inventory',
    'products.loginRequired': 'Login required',
    'products.loginRequiredDesc': 'You must be signed in to view and manage products.',
    'products.goToLogin': 'Go to Login',

    // Products — header
    'products.title': '📦 Products',
    'products.subtitle': 'Manage your inventory — add new items or view the full list.',
    'products.itemCount': '{count} item',
    'products.itemCountPlural': '{count} items',

    // Products — form
    'products.form.title': '➕ Add new product',
    'products.form.name': 'Name',
    'products.form.namePlaceholder': 'Product name',
    'products.form.price': 'Price (€)',
    'products.form.quantity': 'Quantity',
    'products.form.category': 'Category',
    'products.form.categoryPlaceholder': 'e.g. Skateboards',
    'products.form.manufacturer': 'Manufacturer',
    'products.form.manufacturerPlaceholder': 'e.g. Rocket',
    'products.form.barcode': 'Barcode',
    'products.form.barcodePlaceholder': 'EAN / UPC',
    'products.form.weight': 'Weight',
    'products.form.weightPlaceholder': 'e.g. 1.5kg',
    'products.form.availability': 'Availability',
    'products.form.availabilityPlaceholder': 'e.g. In stock / Ships in 3 days',
    'products.form.inStock': 'In stock',
    'products.form.submit': 'Add product',
    'products.form.submitting': 'Saving…',

    // Products — table
    'products.table.title': 'All products',
    'products.table.refresh': '↻ Refresh',
    'products.table.loading': 'Loading…',
    'products.table.loadingProducts': 'Loading products…',
    'products.table.empty': 'No products yet',
    'products.table.emptyDesc': 'Use the form on the left to add your first product.',
    'products.table.colName': 'Name',
    'products.table.colPrice': 'Price',
    'products.table.colQty': 'Qty',
    'products.table.colCategory': 'Category',
    'products.table.colManufacturer': 'Manufacturer',
    'products.table.colBarcode': 'Barcode',
    'products.table.colWeight': 'Weight',
    'products.table.colStock': 'Stock',
    'products.table.colAvailability': 'Availability',
    'products.table.stockYes': 'Yes',
    'products.table.stockNo': 'No',

    // Inline alerts
    'alerts.emailVerified': 'Your email was verified. You can log in now.',
    'alerts.enterEmail': 'Enter the email address you registered with first.',
    'alerts.loggedOut': 'You are logged out.',
    'alerts.apiError': 'Cannot reach API. Check VITE_API_URL and CORS.',
    'alerts.failedToAddProduct': 'Failed to add product.',
    'alerts.couldNotResend': 'Could not send another verification email.',
    'alerts.registrationFailed': 'Registration failed. Review the form and try again.',

    // Swal titles / buttons
    'swal.welcomeBack': 'Welcome back',
    'swal.signedInAs': 'Signed in as {name}.',
    'swal.signedInSuccess': 'Signed in successfully.',
    'swal.continue': 'Continue',
    'swal.loginFailed': 'Login failed',
    'swal.tryAgain': 'Try again',
    'swal.verifyEmail': 'Verify your email',
    'swal.ok': 'OK',
    'swal.registrationFailed': 'Registration failed',
    'swal.verificationSent': 'Verification email sent',
    'swal.productAdded': 'Product added',
    'swal.loggedOut': 'Logged out',
    'swal.sessionCleared': 'Your Passport session was cleared.',
  },

  el: {
    // Navbar
    'nav.signedInAs': 'Συνδεδεμένος ως {name}',
    'nav.logout': 'Αποσύνδεση',
    'nav.notSignedIn': 'Μη συνδεδεμένος',

    // Tabs
    'tabs.register': 'Εγγραφή',
    'tabs.login': 'Σύνδεση',
    'tabs.products': 'Προϊόντα',

    // Register
    'register.title': 'Δημιουργία λογαριασμού',
    'register.subtitle': 'Εγγραφείτε για να ξεκινήσετε',
    'register.fullName': 'Ονοματεπώνυμο',
    'register.fullNamePlaceholder': 'π.χ. Γιάννης Παπαδόπουλος',
    'register.email': 'Διεύθυνση email',
    'register.emailPlaceholder': 'you@example.com',
    'register.password': 'Κωδικός',
    'register.passwordPlaceholder': 'Ελάχ. 8 χαρακτήρες',
    'register.confirmPassword': 'Επιβεβαίωση κωδικού',
    'register.confirmPasswordPlaceholder': 'Επαναλάβετε τον κωδικό',
    'register.submit': 'Δημιουργία λογαριασμού',
    'register.submitting': 'Δημιουργία…',
    'register.resendVerification': 'Επαναποστολή email επαλήθευσης',
    'register.or': 'ή',

    // Login
    'login.title': 'Καλώς ήρθατε',
    'login.subtitle': 'Συνδεθείτε στον λογαριασμό σας',
    'login.email': 'Διεύθυνση email',
    'login.password': 'Κωδικός',
    'login.passwordPlaceholder': 'Ο κωδικός σας',
    'login.submit': 'Σύνδεση',
    'login.submitting': 'Σύνδεση…',
    'login.resendVerification': 'Επαναποστολή email επαλήθευσης',

    // Products — guest
    'products.guestTitle': 'Προϊόντα',
    'products.guestSubtitle': 'Συνδεθείτε για να διαχειριστείτε το απόθεμά σας',
    'products.loginRequired': 'Απαιτείται σύνδεση',
    'products.loginRequiredDesc': 'Πρέπει να είστε συνδεδεμένοι για να δείτε και να διαχειριστείτε τα προϊόντα.',
    'products.goToLogin': 'Μεταβείτε στη Σύνδεση',

    // Products — header
    'products.title': '📦 Προϊόντα',
    'products.subtitle': 'Διαχειριστείτε το απόθεμά σας — προσθέστε νέα αντικείμενα ή δείτε την πλήρη λίστα.',
    'products.itemCount': '{count} αντικείμενο',
    'products.itemCountPlural': '{count} αντικείμενα',

    // Products — form
    'products.form.title': '➕ Προσθήκη νέου προϊόντος',
    'products.form.name': 'Όνομα',
    'products.form.namePlaceholder': 'Όνομα προϊόντος',
    'products.form.price': 'Τιμή (€)',
    'products.form.quantity': 'Ποσότητα',
    'products.form.category': 'Κατηγορία',
    'products.form.categoryPlaceholder': 'π.χ. Skateboards',
    'products.form.manufacturer': 'Κατασκευαστής',
    'products.form.manufacturerPlaceholder': 'π.χ. Rocket',
    'products.form.barcode': 'Barcode',
    'products.form.barcodePlaceholder': 'EAN / UPC',
    'products.form.weight': 'Βάρος',
    'products.form.weightPlaceholder': 'π.χ. 1.5kg',
    'products.form.availability': 'Διαθεσιμότητα',
    'products.form.availabilityPlaceholder': 'π.χ. Άμεσα διαθέσιμο',
    'products.form.inStock': 'Σε απόθεμα',
    'products.form.submit': 'Προσθήκη προϊόντος',
    'products.form.submitting': 'Αποθήκευση…',

    // Products — table
    'products.table.title': 'Όλα τα προϊόντα',
    'products.table.refresh': '↻ Ανανέωση',
    'products.table.loading': 'Φόρτωση…',
    'products.table.loadingProducts': 'Φόρτωση προϊόντων…',
    'products.table.empty': 'Δεν υπάρχουν προϊόντα',
    'products.table.emptyDesc': 'Χρησιμοποιήστε τη φόρμα για να προσθέσετε το πρώτο σας προϊόν.',
    'products.table.colName': 'Όνομα',
    'products.table.colPrice': 'Τιμή',
    'products.table.colQty': 'Ποσ.',
    'products.table.colCategory': 'Κατηγορία',
    'products.table.colManufacturer': 'Κατασκευαστής',
    'products.table.colBarcode': 'Barcode',
    'products.table.colWeight': 'Βάρος',
    'products.table.colStock': 'Απόθεμα',
    'products.table.colAvailability': 'Διαθεσιμότητα',
    'products.table.stockYes': 'Ναι',
    'products.table.stockNo': 'Όχι',

    // Inline alerts
    'alerts.emailVerified': 'Το email σας επαληθεύτηκε. Μπορείτε τώρα να συνδεθείτε.',
    'alerts.enterEmail': 'Εισάγετε πρώτα τη διεύθυνση email εγγραφής.',
    'alerts.loggedOut': 'Έχετε αποσυνδεθεί.',
    'alerts.apiError': 'Αδυναμία σύνδεσης με το API.',
    'alerts.failedToAddProduct': 'Αποτυχία προσθήκης προϊόντος.',
    'alerts.couldNotResend': 'Αδυναμία αποστολής νέου email επαλήθευσης.',
    'alerts.registrationFailed': 'Αποτυχία εγγραφής. Ελέγξτε τη φόρμα και δοκιμάστε ξανά.',

    // Swal titles / buttons
    'swal.welcomeBack': 'Καλώς ήρθατε',
    'swal.signedInAs': 'Συνδεθήκατε ως {name}.',
    'swal.signedInSuccess': 'Επιτυχής σύνδεση.',
    'swal.continue': 'Συνέχεια',
    'swal.loginFailed': 'Αποτυχία σύνδεσης',
    'swal.tryAgain': 'Δοκιμάστε ξανά',
    'swal.verifyEmail': 'Επαληθεύστε το email σας',
    'swal.ok': 'ΟΚ',
    'swal.registrationFailed': 'Αποτυχία εγγραφής',
    'swal.verificationSent': 'Στάλθηκε email επαλήθευσης',
    'swal.productAdded': 'Το προϊόν προστέθηκε',
    'swal.loggedOut': 'Αποσύνδεση',
    'swal.sessionCleared': 'Η συνεδρία Passport διαγράφηκε.',
  },
} as const;

export type Locale = 'en' | 'el';
export type TranslationKey = keyof typeof translations['en'];

export function createTranslator(locale: Locale) {
  return (key: TranslationKey, params?: Record<string, string | number>): string => {
    const dict = translations[locale] as Record<string, string>;
    let value = dict[key] ?? (translations.en as Record<string, string>)[key] ?? key;

    if (params) {
      for (const [k, v] of Object.entries(params)) {
        value = value.replace(`{${k}}`, String(v));
      }
    }

    return value;
  };
}

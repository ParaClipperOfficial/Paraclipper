# Wat R8 niet mag weggooien of hernoemen.
-dontobfuscate
-dontwarn **
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-keep class com.paraclipper.lommerd.** { *; }
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keep class androidx.credentials.playservices.** { *; }
-keep class com.google.android.libraries.identity.googleid.** { *; }

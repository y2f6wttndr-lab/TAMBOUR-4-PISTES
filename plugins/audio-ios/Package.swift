// swift-tools-version: 5.9
// Réglages audio iOS de TAMBOUR 4 PISTES (Capacitor 8, Swift Package Manager).
// Le nom du paquet et le nom du produit doivent correspondre au nom que Capacitor
// dérive du package.json (« audio-ios » → « AudioIos »), sinon CapApp-SPM ne
// trouve pas le produit au moment de compiler.
import PackageDescription

let package = Package(
    name: "AudioIos",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "AudioIos", targets: ["AudioReglagesPlugin"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", from: "8.0.0")
    ],
    targets: [
        .target(
            name: "AudioReglagesPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm")
            ],
            path: "ios/Sources/AudioReglagesPlugin",
            linkerSettings: [.linkedFramework("AVFoundation")]
        )
    ]
)

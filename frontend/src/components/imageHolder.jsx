import React from "react";
import placeholder_image from '../assets/placeholder/placeholder_image.png';

class ImageHolder extends React.Component {
    render() {
        const { src = "", alt = "", size = 200, style = {}, className = "" } = this.props;

            const dimension = typeof size === "number" ? `${size}px` : (size || "200px");

            const containerStyleFallback = {
                width: dimension,
                height: dimension,
                overflow: "hidden",
                display: "inline-block",
                backgroundColor: "#f0f0f0",
                textAlign: "center",
                ...style,
            };

            const imgStyleFallback = {
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
            };
        if (!src) {
            return (
                <div className={className ? `image-holder ${className}` : "image-holder"} style={containerStyleFallback}>
                    <img src={placeholder_image} alt={alt} style={imgStyleFallback} />
                </div>
            );
        }else{
            return (
                <div className={className ? `image-holder ${className}` : "image-holder"} style={containerStyleFallback}>
                    <img src={src} alt={alt} style={imgStyleFallback} />
                </div>
            );
        }



    }
}
        

export default ImageHolder;
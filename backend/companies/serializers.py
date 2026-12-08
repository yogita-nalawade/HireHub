
from rest_framework import serializers
from .models import Company, RecruiterProfile


# IMAGE VALIDATION FUNCTION

def validate_image_file(value):

    if value:
        allowed_extensions = ['.jpg', '.jpeg', '.png']

        file_name = value.name.lower()

        if not any(file_name.endswith(ext) for ext in allowed_extensions):
            raise serializers.ValidationError(
                "Only JPG, JPEG and PNG images are allowed."
            )

        max_file_size = 2 * 1024 * 1024

        if value.size > max_file_size:
            raise serializers.ValidationError(
                "Image size cannot exceed 2 MB."
            )

        try:
            from PIL import Image

            image = Image.open(value)
            image.verify()

            value.seek(0)

        except Exception:
            raise serializers.ValidationError(
                "Invalid image file. Please upload a valid image."
            )

    return value


# COMPANY SERIALIZER

class CompanySerializer(serializers.ModelSerializer):

    def validate_logo(self, value):
        return validate_image_file(value)

    class Meta:
        model = Company
        fields = '__all__'
        read_only_fields = (
            'id',
            'recruiter',
            'created_at',
            'updated_at'
        )


# RECRUITER PROFILE SERIALIZER

class RecruiterProfileSerializer(serializers.ModelSerializer):

    def validate_profile_picture(self, value):
        return validate_image_file(value)

    class Meta:
        model = RecruiterProfile
        fields = '__all__'
        read_only_fields = (
            'id',
            'recruiter',
            'created_at',
            'updated_at'
        )


from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password


User = get_user_model()


# USER REGISTRATION SERIALIZER

class UserRegistrationSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        style={'input_type': 'password'}
    )

    confirm_password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )

    class Meta:
        model = User

        fields = [
            'id',
            'username',
            'email',
            'password',
            'confirm_password',
            'role',
            'phone_number',
        ]

        read_only_fields = ['id']

    def validate_username(self, value):

        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                "This username is already taken."
            )

        return value

    def validate_email(self, value):

        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        return value

    def validate(self, attrs):

        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError({
                'confirm_password': 'Passwords do not match.'
            })

        if attrs.get('role') == 'admin':
            raise serializers.ValidationError({
                'role': 'Admin registration is not allowed.'
            })

        validate_password(attrs['password'])

        return attrs

    def create(self, validated_data):

        validated_data.pop('confirm_password')

        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        return user


# PASSWORD UPDATE SERIALIZER

class PasswordUpdateSerializer(serializers.Serializer):

    current_password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )

    new_password = serializers.CharField(
        write_only=True,
        min_length=8,
        style={'input_type': 'password'}
    )

    confirm_new_password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )

    def validate(self, attrs):

        if attrs['new_password'] != attrs['confirm_new_password']:
            raise serializers.ValidationError({
                'confirm_new_password': 'New passwords do not match.'
            })

        validate_password(
            attrs['new_password'],
            user=self.context['request'].user
        )

        return attrs


# ADMIN USER MANAGEMENT SERIALIZER

class AdminUserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'phone_number',
            'is_active',
            'is_email_verified',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'phone_number',
            'is_email_verified',
            'created_at',
        ]

    def validate_role(self, value):

        user = self.instance

        if user and user.is_superuser and value != 'admin':
            raise serializers.ValidationError(
                "A superuser must retain the admin role."
            )

        return value

    def validate_is_active(self, value):

        user = self.instance

        if user and user.is_superuser and not value:
            raise serializers.ValidationError(
                "A superuser account cannot be deactivated here."
            )

        if user and user == self.context['request'].user and not value:
            raise serializers.ValidationError(
                "You cannot deactivate your own account."
            )

        return value


from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model

from profiles.models import JobSeekerProfile


User = get_user_model()


@receiver(post_save, sender=User)
def create_job_seeker_profile(sender, instance, created, **kwargs):

    if created and instance.role == 'job_seeker':

        JobSeekerProfile.objects.get_or_create(
            user=instance,
            defaults={
                'full_name': instance.username
            }
        )

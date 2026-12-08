
from django.db import models
from django.conf import settings

from companies.models import Company


# JOB CATEGORY MODEL

class JobCategory(models.Model):

    category_name = models.CharField(
        max_length=100,
        unique=True
    )

    description = models.TextField(
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.category_name


# JOB POSTING MODEL

class JobPosting(models.Model):

    EMPLOYMENT_TYPE_CHOICES = [
        ('full_time', 'Full-Time'),
        ('part_time', 'Part-Time'),
        ('internship', 'Internship'),
        ('work_from_home', 'Work From Home'),
    ]

    JOB_STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('open', 'Open'),
        ('closed', 'Closed'),
    ]

    APPROVAL_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    recruiter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='job_postings'
    )

    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='job_postings'
    )

    title = models.CharField(max_length=200)

    description = models.TextField()

    category = models.ForeignKey(
        JobCategory,
        on_delete=models.PROTECT,
        related_name='jobs'
    )

    required_skills = models.TextField()

    experience_years = models.PositiveIntegerField(default=0)

    salary_min = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )

    salary_max = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )

    location = models.CharField(max_length=200)

    employment_type = models.CharField(
        max_length=30,
        choices=EMPLOYMENT_TYPE_CHOICES
    )

    vacancies = models.PositiveIntegerField(default=1)

    application_deadline = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=JOB_STATUS_CHOICES,
        default='draft'
    )

    approval_status = models.CharField(
        max_length=20,
        choices=APPROVAL_STATUS_CHOICES,
        default='pending'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

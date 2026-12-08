
from django.contrib import admin
from .models import Interview


@admin.register(Interview)
class InterviewAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'application',
        'interview_date',
        'interview_time',
        'interview_mode',
        'status',
        'created_at',
    )

    list_filter = (
        'status',
        'interview_mode',
        'interview_date',
    )

    search_fields = (
        'application__job__title',
        'application__job_seeker__username',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )

    ordering = ('-interview_date',)

    list_select_related = (
        'application',
        'application__job',
        'application__job_seeker',
    )

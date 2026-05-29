from django.shortcuts import render, redirect
from django.views import View
from .models import Comment
from .forms import CommentForm
from django.contrib.auth.decorators import login_required

class HomeView(View):
    def get(self, request):
        # Home page - no comments
        return render(request, 'home/index.html')

    def post(self, request):
        # Redirect POST to contact page
        return redirect('home:contact')


class ContactView(View):
    def get(self, request):
        # فقط کامنت‌های اصلی (بدون والد) و تایید شده را می‌گیریم
        comments = Comment.objects.filter(parent=None, is_active=True)
        form = CommentForm()

        context = {
            'comments': comments,
            'form': form
        }
        return render(request, 'home/contact.html', context)

    def post(self, request):
        if not request.user.is_authenticated:
            return redirect('account:login')  # یا هر مسیر لاگین که دارید

        form = CommentForm(request.POST)
        if form.is_valid():
            new_comment = form.save(commit=False)
            new_comment.user = request.user

            # بررسی اینکه آیا این یک ریپلای است یا کامنت اصلی
            parent_id = request.POST.get('parent_id')
            if parent_id:
                new_comment.parent = Comment.objects.get(id=parent_id)

            new_comment.save()
            return redirect('home:contact')

        # در صورت نامعتبر بودن فرم
        comments = Comment.objects.filter(parent=None, is_active=True)
        return render(request, 'home/contact.html', {'comments': comments, 'form': form})

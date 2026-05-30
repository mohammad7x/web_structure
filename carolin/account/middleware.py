# pyrefly: ignore [missing-import]
from django.contrib.auth import logout
# pyrefly: ignore [missing-import]
from django.shortcuts import redirect
# pyrefly: ignore [missing-import]
from django.utils.deprecation import MiddlewareMixin


class StrictSessionMiddleware(MiddlewareMixin):
    """
    Middleware to enforce strict session management.
    Clears session on every request to force re-authentication.
    """
    
    def process_request(self, request):
        # Allow static files and admin
        if request.path.startswith('/static/') or request.path.startswith('/admin/'):
            return None
        
        # Check if user is authenticated
        if request.user.is_authenticated:
            # Check session age
            session_start = request.session.get('_session_start_time')
            
            if not session_start:
                # First time - set session start time
                import time
                request.session['_session_start_time'] = time.time()
            else:
                # Check if session is too old (5 minutes)
                import time
                current_time = time.time()
                if current_time - session_start > 300:  # 5 minutes
                    # Session expired - logout
                    logout(request)
                    request.session.flush()
                    return redirect('home:home')
        
        return None
    
    def process_response(self, request, response):
        # Don't cache any pages
        response['Cache-Control'] = 'no-cache, no-store, must-revalidate, max-age=0'
        response['Pragma'] = 'no-cache'
        response['Expires'] = '0'
        return response

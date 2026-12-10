from rest_framework import serializers


class SearchQuerySerializer(serializers.Serializer):
    """
    Validates the incoming chat/search request body.
    Only `query` is required; `collection` defaults to "Docs" and `mode` to "research".
    """
    query = serializers.CharField(required=True, allow_blank=False)
    collection = serializers.CharField(required=False, default="Docs")
    mode = serializers.ChoiceField(choices=["research", "study"], required=False, default="research")
    history = serializers.ListField(
        child=serializers.DictField(),
        required=False,
        default=list,
    )